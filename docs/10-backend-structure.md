# 10 — Backend Structure (NestJS)

## 1. Folder layout: `apps/api`

```
apps/api/src/
├─ main.ts                         # HTTP + WebSocket entry
├─ worker.ts                       # Worker entry: BullMQ processors + cron (same code, different modules loaded)
├─ app.module.ts
├─ core/                           # Cross-cutting infrastructure (no business logic)
│  ├─ config/                      # Typed config from env (Zod-validated at boot)
│  ├─ prisma/                      # PrismaService + org-scope extension + TypedSQL loader
│  ├─ redis/
│  ├─ queue/                       # BullMQ module, queue names, base processor
│  ├─ outbox/                      # Outbox writer + relay
│  ├─ events/                      # Domain event types & in-process bus
│  ├─ auth/                        # JWT strategy, guards (UserAuthGuard, AdminAuthGuard, OptionalAuth)
│  ├─ authz/                       # CASL ability factory, @CheckPolicies decorator, PoliciesGuard
│  ├─ rate-limit/                  # Throttler with Redis storage, per-route tiers
│  ├─ validation/                  # Zod pipe (nestjs-zod), OpenAPI generation
│  ├─ errors/                      # AppError, error codes, global exception filter
│  ├─ logging/                     # pino logger, request-id, PII redaction
│  ├─ audit/                       # AuditService + @Audit() interceptor
│  ├─ crypto/                      # KMS envelope encryption, HMAC helpers
│  ├─ storage/                     # S3 presign, signed URLs (MinIO locally)
│  ├─ settings/                    # Settings & feature flags (cached in Redis)
│  ├─ entitlements/                # Plan → limits ("FREE" plan in MVP)
│  └─ health/                      # /health/live, /health/ready
├─ providers/                      # Adapters to outside services (interface + implementations)
│  ├─ sms/                         # SmsProvider: msg91 | gupshup | console (dev)
│  ├─ whatsapp/                    # WhatsAppProvider: meta-cloud | console
│  ├─ push/                        # PushProvider: fcm
│  ├─ email/                       # EmailProvider: ses | mailpit
│  ├─ maps/                        # MapsProvider: google | osrm (later) | fake (tests)
│  ├─ verification/                # VerificationProvider: <aggregator> | manual
│  └─ payments/                    # PaymentProvider: razorpay (P2)
├─ modules/                        # Business modules
│  ├─ auth/                        # OTP request/verify, sessions, refresh rotation
│  ├─ users/                       # Me, devices, consents, data export, deletion
│  ├─ orgs/                        # Organisations, members, invites, checklist, counters
│  ├─ locations/                   # Places, pincodes, autocomplete, reverse geocode
│  ├─ catalog/                     # Vehicle types, goods categories
│  ├─ fleet/                       # Vehicles, drivers
│  ├─ documents/                   # Uploads, scans, signed URLs, expiry
│  ├─ verification/                # Verification requests, provider calls, badges
│  ├─ geo/                         # Lane geometry service (cache + provider)
│  ├─ routes/                      # Regular routes, bulk publish
│  ├─ rates/                       # Rate cards, CSV import/export
│  ├─ truck-posts/                 # Truck availability listings, freshness
│  ├─ load-posts/                  # Load requirements
│  ├─ matching/                    # Candidate SQL, detour check, scoring, reverse matching
│  ├─ search/                      # Public search endpoints, result grouping, caching, SearchLog
│  ├─ pricing/                     # Indicative estimates, pricing parameters, diesel prices
│  ├─ alerts/                      # Saved searches
│  ├─ contacts/                    # Contact reveal with quotas
│  ├─ enquiries/                   # Enquiries + chat messages
│  ├─ realtime/                    # Socket.IO gateway, rooms, auth on connect
│  ├─ quotes/
│  ├─ bookings/                    # Lifecycle state machine, assignment, events, payments record
│  ├─ transport-docs/              # LR PDF generation, POD, e-way bill capture
│  ├─ reviews/
│  ├─ trust/                       # Reports, trust signals (rules), blocklist, org blocks, trust score
│  ├─ disputes/
│  ├─ notifications/               # Decide → deliver pipeline, templates, preferences, digests
│  ├─ growth/                      # Referrals, share links, assisted onboarding
│  ├─ cms/                         # Pages, FAQs, banners, lane pages
│  ├─ seo/                         # Lane & city page data, sitemap feeds
│  ├─ analytics/                   # Dashboards, rollups, KPI queries
│  ├─ billing/                     # Plans, subscriptions, credits, featured, payments (dormant)
│  ├─ webhooks/                    # WhatsApp, SMS, Razorpay, verification callbacks
│  └─ admin/                       # Admin-only controllers grouped by area (use services above)
│     ├─ admin-auth/ · staff/ · roles/ · metrics/ · moderation/ · support/ · settings/ ...
└─ jobs/                           # Cron schedules (registered only in worker.ts)
```

## 2. Anatomy of a module

```
modules/truck-posts/
├─ truck-posts.module.ts
├─ truck-posts.controller.ts       # HTTP only: parse (Zod), call service, map response
├─ truck-posts.service.ts          # Business rules; transactions; writes outbox events
├─ truck-posts.repository.ts       # Prisma queries (keeps services readable & testable)
├─ truck-posts.policies.ts         # CASL rules: who can create/update/delete
├─ truck-posts.events.ts           # Event names & payload types (truck_post.created …)
├─ processors/
│  ├─ freshness.processor.ts       # "Still available?" pings
│  └─ expiry.processor.ts
├─ sql/                            # TypedSQL files for raw queries (if any)
└─ __tests__/                      # unit + integration tests
```

**Rules**
1. Controllers never touch Prisma directly.
2. A module may call another module's **service** (exported), never its repository or tables.
3. Side effects (notifications, matching, PDFs) happen through **events → outbox → queues**, never inline.
4. Every write that matters to support or security calls `AuditService`.
5. Request/response shapes come only from `@tx/contracts`.

## 3. Request pipeline

```
Request
 → Helmet / CORS / body limits
 → RequestId + logger context
 → RateLimitGuard (IP + user + route tier)
 → AuthGuard (JWT; Optional on public routes)
 → OrgContextInterceptor (X-Org-Id ⇒ verified membership ⇒ req.org)
 → PoliciesGuard (CASL: role + ownership)
 → ZodValidationPipe
 → Controller → Service (transaction, outbox)
 → Response serializer (strips private fields like phone numbers)
 → Exception filter (AppError → JSON error)
```

## 4. Authentication details

| Item | Design |
|---|---|
| OTP | 6 digits; stored as HMAC in Redis (TTL 5 min); 3 verify attempts; resend after 30 s; limits per phone (5/hour), per IP (20/hour), per device; Indian numbers only; CAPTCHA (Cloudflare Turnstile) after unusual activity |
| Tokens | Access JWT 15 min (EdDSA/RS256, `kid` for key rotation), claims: `sub`, `sid`, `orgs` (ids+roles, short list), `aud=user` |
| Refresh | Opaque random 256-bit token, stored hashed in `sessions`; **rotated on every use**; reuse of an old token ⇒ revoke the whole family (stolen token protection) |
| Web | Refresh token in httpOnly, Secure, SameSite=Lax cookie on the parent domain; CSRF protection with double-submit token on `/auth/refresh` |
| Mobile | Refresh token in SecureStore; access token in memory |
| Admin | Separate `AdminAuthGuard`: email + Argon2id password + **TOTP required**; `aud=admin`; 8 h max session; optional IP allow-list |

## 5. Authorization (CASL)

```ts
// Simplified ability rules
if (member.role === 'OWNER' || member.role === 'MANAGER') can('manage', 'Vehicle', { orgId });
if (member.role === 'STAFF') can(['read','create','update'], ['TruckPost','Route','Enquiry','Booking'], { orgId });
if (member.role === 'DRIVER') {
  can('read', 'Booking', { driverUserId: user.id });
  can('updateStatus', 'Booking', { driverUserId: user.id });
}
if (org.type === 'CUSTOMER') can('manage', 'LoadPost', { orgId });
can('read', 'Enquiry', { participantOrgIds: { $in: [orgId] } });
```

**Defence in depth:** a Prisma client extension adds `orgId = req.org.id` to queries on org-owned models automatically. A missing check in a service therefore cannot leak another organisation's data. PostgreSQL Row-Level Security is a Phase 3 option.

## 6. Data access

- Prisma for CRUD; **TypedSQL** (`.sql` files, type-checked) for PostGIS and heavy reports.
- Transactions: `prisma.$transaction` with `Serializable` isolation only where needed (quote accept → booking; P2 capacity allocation).
- Read replica (Stage 2) for search and analytics via a second Prisma client.
- Connection pooling: Prisma pool per instance + RDS Proxy / PgBouncer at Stage 2.

## 7. Events, outbox & queues

```ts
// inside TruckPostsService.create()
await prisma.$transaction(async (tx) => {
  const post = await tx.truckPost.create({ data });
  await this.outbox.add(tx, 'truck_post.created', { truckPostId: post.id, orgId });
  return post;
});
// worker: outbox relay → queue 'matching' → ReverseMatchProcessor
```

| Event | Consumers |
|---|---|
| `truck_post.created` / `.reposted` | geo (lane geometry), matching (reverse match), analytics |
| `load_post.created` | geo, matching (notify carriers in waves) |
| `enquiry.created` | notifications, response-time tracker |
| `message.created` | realtime fan-out, notifications (if recipient offline) |
| `quote.sent` / `.accepted` | notifications; accepted ⇒ bookings creates booking (same transaction in practice) |
| `booking.status_changed` | notifications, realtime, trust (on-time stats) |
| `document.uploaded` | documents (scan, compress, thumbnail) |
| `verification.requested` | verification (provider call) |
| `review.created` | trust (rating aggregate) |
| `report.created` | trust (priority triage) |

Job settings: retries with exponential backoff (5 attempts), dead-letter queue, idempotency keys per job, Bull Board dashboard (admin-only) for monitoring.

## 8. Scheduled jobs

| Job | Schedule (IST) | Module |
|---|---|---|
| Expire posts / enquiries / quotes | */15 min | truck-posts, load-posts, enquiries, quotes |
| Freshness pings | hourly | truck-posts |
| Route schedule refresh (search cache warm-up) | 00:30 daily | routes |
| Document & e-way bill expiry reminders | 09:00 daily | documents, transport-docs |
| Unanswered enquiry reminders | every 30 min | enquiries |
| Alert digests | 08:00 daily | alerts, notifications |
| Trust score & response-rate recompute | 02:00 daily | trust |
| KPI rollups | 01:00 daily | analytics |
| Auto-complete delivered bookings (no dispute after 72 h) | hourly | bookings |
| Cleanup (expired sessions, orphan uploads) | 03:00 daily | users, documents |

## 9. Booking state machine (code-enforced)

```ts
const transitions: Record<BookingStatus, BookingStatus[]> = {
  CONFIRMED:           ['VEHICLE_ASSIGNED', 'CANCELLED'],
  VEHICLE_ASSIGNED:    ['REACHED_PICKUP', 'CANCELLED'],
  REACHED_PICKUP:      ['LOADED', 'CANCELLED'],
  LOADED:              ['IN_TRANSIT'],
  IN_TRANSIT:          ['REACHED_DESTINATION', 'DISPUTED'],
  REACHED_DESTINATION: ['DELIVERED', 'DISPUTED'],
  DELIVERED:           ['COMPLETED', 'DISPUTED'],
  DISPUTED:            ['COMPLETED', 'CANCELLED'],   // admin resolution only
  COMPLETED:           [],
  CANCELLED:           [],
};
```

Who may move which step: carrier staff, assigned driver (pickup → delivered), customer (confirm delivery), admin (dispute resolution). Every move writes a `BookingEvent` and an outbox event.

## 10. Configuration & secrets

- `.env` locally (never committed; `.env.example` documents every key).
- Staging/production: AWS Secrets Manager → injected as env at container start.
- Config validated with Zod at boot. The app refuses to start with missing or invalid config.
- Provider selection by config: `SMS_PROVIDER=console` in development prints OTPs to the terminal.

## 11. Error codes (examples)

| Code | HTTP | Meaning |
|---|---|---|
| `AUTH_OTP_INVALID` | 400 | Wrong OTP |
| `AUTH_OTP_LOCKED` | 429 | Too many attempts |
| `ORG_ACCESS_DENIED` | 403 | Not a member / wrong role |
| `VEHICLE_DUPLICATE_IN_ORG` | 409 | Same registration already in your fleet |
| `TRUCK_POST_OVERLAP` | 409 | Vehicle already has an active post on these dates |
| `REVEAL_QUOTA_EXCEEDED` | 429 | Daily contact limit reached (verify to raise it) |
| `ENTITLEMENT_LIMIT` | 402 | Plan limit (only once monetisation is on) |
| `QUOTE_EXPIRED` | 409 | Quote past validity |
| `BOOKING_INVALID_TRANSITION` | 409 | Status change not allowed |
| `CONTENT_FLAGGED` | 422 | Text contains blocked patterns (e.g. "advance token") |

## 12. Testing strategy

| Level | Tool | What |
|---|---|---|
| Unit | Vitest | Services, scoring, pricing formula, state machine, validators |
| Integration | Vitest + Testcontainers (PostGIS, Redis) | Repositories, raw spatial SQL, outbox, queues |
| API / e2e | Supertest against the running app | Auth, permissions (every role × every endpoint matrix), main flows |
| Matching golden set | Fixtures | 50 lane scenarios with expected matches (see 08) |
| Contract | Zod schemas | Responses validated against contracts in tests |
| Load | k6 | Search, post, chat at target load |
| Security | ZAP baseline scan, dependency audit, CodeQL | Every release |

Target: ≥ 80% coverage on `modules/*/` services; 100% of permission rules covered by tests.
