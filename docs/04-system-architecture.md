# 04 — System Architecture

## 1. Principles

1. **One backend API for everything.** Website, mobile app and admin panel all use the same NestJS API. No business logic in clients.
2. **Modular monolith first.** One deployable backend split into strict modules (auth, listings, matching, bookings…). Each module owns its tables and talks to others through services/events. We can split a module into its own service later (matching and notifications are the first candidates) without rewriting.
3. **Side effects run in the background.** Notifications, matching alerts, PDF generation, verification calls and document scans run in background jobs, never inside the user's request.
4. **Managed services over self-hosting** where it saves time (database, Redis, storage, email).
5. **India region.** Production data lives in AWS Mumbai (ap-south-1).
6. **Provider adapters.** SMS, WhatsApp, maps, verification and payments sit behind interfaces, so we can switch vendors on price or quality.
7. **Shared contracts.** One set of TypeScript/Zod schemas defines every request and response, used by API, web, admin and mobile.

## 2. High-level diagram

```mermaid
flowchart TB
  subgraph Clients
    W[Website<br/>Next.js]
    AD[Admin panel<br/>Next.js]
    MO[Mobile app<br/>React Native / Expo]
  end

  CDN[CDN + WAF<br/>CloudFront / Cloudflare]

  subgraph Backend["Backend (AWS Mumbai)"]
    API[API service<br/>NestJS REST + Socket.IO]
    WK[Worker service<br/>NestJS + BullMQ jobs & cron]
    PG[(PostgreSQL + PostGIS)]
    RD[(Redis<br/>cache · queues · rate limits · sockets)]
    S3[(S3 object storage<br/>private documents · public images)]
  end

  subgraph Providers["External providers (via adapters)"]
    SMS[SMS OTP<br/>DLT-registered]
    WA[WhatsApp Business<br/>Cloud API]
    FCM[Firebase Cloud Messaging]
    MAPS[Maps & routing<br/>Google Maps Platform]
    VER[Verification APIs<br/>GST · DL · RC]
    RZP[Razorpay<br/>Phase 2]
    SES[Email<br/>Amazon SES]
  end

  W & AD & MO --> CDN --> API
  MO -. websocket .-> API
  W -. websocket .-> API
  API <--> PG
  API <--> RD
  API --> S3
  WK <--> PG
  WK <--> RD
  WK --> S3
  WK --> SMS & WA & FCM & VER & SES
  API --> MAPS
  WK --> MAPS
  RZP -. webhooks .-> API
  WA -. webhooks .-> API
```

## 3. Components

| Component | Technology | Responsibility |
|---|---|---|
| **Website** | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui | Public pages + SEO lane/city pages (server-rendered), search, customer / agency / driver dashboards |
| **Admin panel** | Next.js (separate app, separate domain `admin.<domain>`) | Operations, verification, moderation, settings. Separate login with 2-factor |
| **Mobile app** | React Native + Expo (Expo Router, EAS Build, EAS Update) | Same features as website for customer, agency and driver; agency-driver trip mode |
| **API service** | Node.js 24/26 LTS, NestJS, Prisma | REST API `/api/v1`, Socket.IO gateway, auth, validation, business rules |
| **Worker service** | Same NestJS codebase, different entry point | BullMQ job processors and scheduled jobs |
| **Database** | PostgreSQL 16+ with PostGIS and pg_trgm | All business data; spatial matching; text search for places |
| **Redis** | Redis 7 (ElastiCache in production) | Cache, OTPs, rate-limit counters, BullMQ queues, Socket.IO adapter |
| **Object storage** | Amazon S3 + CloudFront | Private bucket: documents (RC, DL, GST, LR, POD). Public bucket: vehicle photos, logos, share images |
| **Maps & routing** | Google Maps Platform via `MapsProvider` adapter | Address autocomplete (optional), road route geometry (cached), map display |
| **Notifications** | FCM, WhatsApp Cloud API, SMS provider, SES | Delivered by the worker through one notification pipeline |
| **Payments** | Razorpay (Phase 2) | Subscriptions, credits, featured listings |

## 4. Shared code (monorepo)

```mermaid
flowchart LR
  C[packages/contracts<br/>Zod schemas + types] --> API[apps/api]
  C --> AC[packages/api-client<br/>typed client + React Query hooks]
  AC --> WEB[apps/web]
  AC --> ADM[apps/admin]
  AC --> MOB[apps/mobile]
  T[packages/design-tokens] --> UI[packages/ui<br/>web components] --> WEB & ADM
  T --> MOB
  DB[packages/db<br/>Prisma schema + migrations] --> API
  U[packages/utils<br/>INR, IST, GSTIN, vehicle no.] --> API & WEB & ADM & MOB
  I[packages/i18n<br/>translation files] --> WEB & MOB
```

A change to a request shape is made **once** in `contracts`. TypeScript then reports errors in every app that must change.

## 5. Request flow (example: search)

```mermaid
sequenceDiagram
  participant App as Web / Mobile
  participant API as API (NestJS)
  participant R as Redis
  participant PG as PostgreSQL + PostGIS
  App->>API: GET /api/v1/search/trucks?origin=...&destination=...&date=...
  API->>API: Auth guard (optional for search) · rate limit · validate (Zod)
  API->>R: Cached result for this exact query? (TTL 60 s)
  alt cache miss
    API->>PG: Spatial candidate query (truck posts + routes)
    PG-->>API: Candidates
    API->>API: Detour check · scoring · indicative price
    API->>R: Store result
  end
  API-->>App: Grouped results (no phone numbers)
  API--)PG: Async: SearchLog row (demand analytics)
```

## 6. Authentication flow

```mermaid
sequenceDiagram
  participant U as User app
  participant API
  participant R as Redis
  participant SMS as SMS provider
  U->>API: POST /auth/otp/request {phone}
  API->>R: Rate-limit check (phone, IP, device)
  API->>R: Store hash(OTP), TTL 5 min, attempts 0
  API->>SMS: Send OTP (DLT template)
  U->>API: POST /auth/otp/verify {phone, otp, device}
  API->>R: Compare hash, increment attempts
  API->>API: Create/find user, create session
  API-->>U: accessToken (15 min) + refreshToken (30 days, rotating)
  Note over U,API: Web: refresh token in httpOnly Secure cookie<br/>Mobile: refresh token in SecureStore
  U->>API: POST /auth/refresh (token rotation, reuse ⇒ revoke whole session family)
```

Admin authentication is **separate**: email + password (Argon2id) + mandatory TOTP 2FA, separate token audience, shorter sessions (8 h), optional IP allow-list.

## 7. Events, jobs and real-time

### 7.1 Domain events with outbox

When something important happens (truck post created, enquiry sent, booking status changed), the service writes the business change **and** an `OutboxEvent` row in the **same database transaction**. A relay in the worker reads pending outbox rows and puts them on BullMQ queues. No event is lost if Redis or the worker is down.

### 7.2 Queues

| Queue | Jobs | Notes |
|---|---|---|
| `notifications` | send push / SMS / WhatsApp / email; digests | Per-channel rate limits; retries with backoff |
| `matching` | reverse-match new truck post / load post; alert fan-out | Throttled per recipient |
| `geo` | compute lane geometry; geocode missing pincodes | Results cached forever per lane |
| `documents` | virus scan, image compression, thumbnails, LR PDF generation, EXIF removal | |
| `verification` | GST / DL / RC API calls | Idempotent; provider retries |
| `listings` | expire posts, freshness pings, route schedule refresh | Cron-driven |
| `reminders` | document expiry, e-way bill expiry, unanswered enquiries | Cron-driven |
| `analytics` | daily rollups (KPIs, lane supply/demand) | Nightly |
| `outbox` | outbox relay | Every few seconds |

### 7.3 Scheduled jobs (cron, IST)

| Job | Schedule |
|---|---|
| Expire truck posts / load posts / enquiries / quotes | Every 15 min |
| "Still available?" freshness pings | Hourly (sends to posts idle > 24 h) |
| Document & e-way bill expiry reminders | Daily 09:00 |
| Alert digests | Daily 08:00 |
| KPI rollups | Daily 01:00 |
| Trust score recompute | Daily 02:00 |
| Database backups | Managed (RDS automated + point-in-time recovery) |

### 7.4 Real-time (Socket.IO)

- Authenticated with the access token on connect.
- Rooms: `user:{userId}`, `org:{orgId}`, `enquiry:{enquiryId}`, `booking:{bookingId}`.
- Events: `notification.new`, `enquiry.new`, `message.new`, `message.read`, `quote.new`, `quote.updated`, `booking.updated`.
- Redis adapter lets several API instances share rooms.
- If the socket is disconnected, the app falls back to push notifications + refetch on open.

## 8. Maps & routing strategy

| Need | MVP approach | Cost control |
|---|---|---|
| City/town search | **Our own place & pincode tables** (All India, pg_trgm fuzzy search) | Free; no external call per keystroke |
| Exact address (optional) | Google Places Autocomplete with session tokens | Only when user types a street address |
| Road path for a lane | Google Routes API **once per unique lane** (origin, destination, via) → stored in `lane_geometries` | Lanes repeat heavily, so most lookups are cache hits |
| Distance for scoring / detours | Straight-line distance × India road factor (≈1.3), refined by stored lane distances | Zero API calls |
| Map display | Google Maps (web + Android), loaded only in "Map view" | Shows India's official boundaries (legal requirement for maps in India) |
| Phase 2/3 option | Self-hosted OSRM / Valhalla on OpenStreetMap India data, or Mappls / Ola Maps | Switch behind `MapsProvider` interface if costs grow |

## 9. Notification pipeline

```mermaid
flowchart LR
  E[Domain event] --> N[NotificationService.decide<br/>who? which category?]
  N --> P{User preferences<br/>+ quiet hours<br/>+ throttle}
  P --> IA[In-app record<br/>always]
  P --> PU[Push FCM]
  P --> WA[WhatsApp template]
  P --> SM[SMS critical only]
  P --> EM[Email]
  PU & WA & SM & EM --> D[Delivery log<br/>status from provider webhooks]
```

Channel rules (defaults, admin-configurable): OTP → SMS (WhatsApp authentication template as fallback). New enquiry / quote / booking change → in-app + push + WhatsApp. Match alerts → push; WhatsApp only if opted in; max 5 per day, then digest.

## 10. File pipeline

1. Client asks `POST /uploads/presign` (type, size, mime). API checks rules (max 10 MB, allowed types).
2. Client uploads **directly to S3** using the presigned URL (no file passes through the API).
3. Client calls `POST /documents` to confirm. Worker: virus scan (ClamAV), strip EXIF/GPS, compress images, create thumbnail.
4. Private files are served only via **short-lived signed URLs** (5 min) after permission check.

## 11. Mobile app architecture

- **Expo + Expo Router**, TypeScript, NativeWind (Tailwind styles shared with web tokens).
- **One app, role-based navigation**: Customer tabs / Agency tabs / Independent driver tabs / Agency-driver trip mode.
- **Data:** TanStack Query (cache, retries, offline persistence of last data), Zustand for small UI state.
- **Offline tolerance:** form drafts saved locally; status updates & POD uploads queued and retried when network returns.
- **Push:** FCM via `expo-notifications`; deep links open the right screen.
- **Secure storage:** refresh token in `expo-secure-store`.
- **Updates:** EAS Update for instant JavaScript fixes; store releases for native changes.
- **Size & performance:** Hermes engine, FlashList for long lists, images via expo-image with caching.
- **Android first** (where drivers are); iOS built from the same code and released when ready (Apple developer account needed).

## 12. Technology choices and alternatives

| Decision | Chosen | Alternatives considered | Why |
|---|---|---|---|
| Mobile | React Native + Expo | Flutter, native Kotlin | Same language (TypeScript) as web and API, so we share schemas, API client and logic; OTA updates; one team |
| Backend style | Modular monolith | Microservices | Faster to build and operate for a small team; clean module boundaries allow later split |
| API style | REST + Socket.IO | GraphQL, tRPC | Simple to cache, document (OpenAPI) and consume from mobile; partners can use it later |
| Database | PostgreSQL + PostGIS | MongoDB, MySQL | Relational integrity for bookings; best-in-class geospatial queries for matching |
| ORM | Prisma | TypeORM, Drizzle | Strong types, migrations; PostGIS via raw SQL / TypedSQL where needed |
| Queue | BullMQ on Redis | RabbitMQ, SQS | Already need Redis; great Node support, cron, retries, dashboards |
| Validation & contracts | Zod (shared package) | class-validator | One schema for client + server; generates OpenAPI |
| Authorization | CASL | Hand-written checks | Role + ownership rules in one place, testable |
| Web UI | Tailwind + shadcn/ui (Radix) | MUI, Chakra | Modern look, accessible primitives, full control of design |
| Charts | Recharts (web/admin) | Chart.js, ECharts | React-native fit, enough for dashboards |
| Hosting | AWS Mumbai | GCP, Azure, single VPS | Mature managed Postgres with PostGIS, India region, S3/SES ecosystem |

## 13. Environments & deployment

| Environment | Purpose | Setup |
|---|---|---|
| **Local** | Development on your Windows PC | Docker Desktop: PostgreSQL+PostGIS, Redis, MinIO (S3-compatible), Mailpit. Apps run with `npm run dev`. SMS/WhatsApp providers are stubbed (OTP printed in console) |
| **Staging** | Testing before release; demo | Small instances; same code as production; test providers |
| **Production** | Real users | See stages below |

**Hosting stages** (grow only when needed):

| Stage | When | Setup |
|---|---|---|
| 0: Beta | First users | 1 EC2 / Lightsail server running Docker Compose (API, worker, Postgres+PostGIS, Redis) + daily backups to S3; web on Vercel (Mumbai region) or same server |
| 1: Launch | Public launch | ECS Fargate (API ×2, worker ×1), RDS PostgreSQL (Multi-AZ, PostGIS), ElastiCache Redis, S3 + CloudFront, Vercel/Amplify for Next.js |
| 2: Scale | High traffic | Autoscaling, RDS read replica for search & analytics, RDS Proxy / PgBouncer, table partitioning, split matching/notification workers |

**CI/CD:** GitHub Actions: lint, type-check, unit & integration tests (Testcontainers with PostGIS), build, deploy to staging on merge to `main`, manual promotion to production. Mobile builds with EAS Build; store submission with EAS Submit.

## 14. Observability

- **Errors:** Sentry for API, web, admin and mobile (with release tracking).
- **Logs:** structured JSON (pino) with request ID, user ID, org ID; shipped to CloudWatch; **retained 180 days in India** (CERT-In requirement).
- **Metrics:** request rate/latency/errors per endpoint, queue depth & failures, DB slow queries; dashboards + alerts.
- **Uptime:** external checks on website, API health and admin.
- **Product analytics:** PostHog (funnels: search → contact → enquiry → booking).
- **Clock sync:** servers use NTP (CERT-In requirement).
