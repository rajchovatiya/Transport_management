# 09 — Frontend Structure (Website, Admin, Mobile App)

## 1. Monorepo layout

One Git repository, managed with **npm workspaces + Turborepo** (npm ships with Node, so nothing extra to install on Windows).

```
transport-exchange/
├─ apps/
│  ├─ api/              # NestJS backend (HTTP + WebSocket + worker entry)   → see 10
│  ├─ web/              # Next.js: public site, SEO pages, customer/agency/driver dashboards
│  ├─ admin/            # Next.js: admin panel (separate domain & login)       → see 11
│  └─ mobile/           # Expo React Native app (Android + iOS)
├─ packages/
│  ├─ contracts/        # Zod schemas + TypeScript types for every API request/response
│  ├─ api-client/       # Typed fetch client + TanStack Query hooks (web, admin, mobile)
│  ├─ db/               # Prisma schema, migrations, seed scripts, raw SQL (used by api only)
│  ├─ design-tokens/    # Colours, spacing, radius, typography → Tailwind preset + RN theme
│  ├─ ui/               # Web component library (shadcn/ui + Radix) used by web & admin
│  ├─ i18n/             # Translation files (en now; hi, gu later) in ICU message format
│  ├─ utils/            # Shared helpers: INR format, IST dates, GSTIN/PAN/vehicle-no validators
│  └─ config/           # Shared tsconfig, ESLint, Prettier, Tailwind base
├─ infra/
│  ├─ docker/           # docker-compose for local: postgres+postgis, redis, minio, mailpit
│  └─ terraform/        # (Stage 1) AWS infrastructure as code
├─ docs/                # This blueprint
├─ .github/workflows/   # CI/CD
├─ turbo.json
├─ package-lock.json
└─ package.json
```

## 2. Website: `apps/web` (Next.js App Router)

```
apps/web/src/
├─ app/
│  ├─ (marketing)/                 # Static / ISR pages
│  │  ├─ page.tsx                  # Home: hero search, how it works, popular lanes, trust
│  │  ├─ for-transporters/page.tsx # Agency landing
│  │  ├─ for-drivers/page.tsx      # Driver landing + app download
│  │  ├─ about/ · contact/ · help/ · blog/[slug]/
│  │  └─ legal/[slug]/             # terms, privacy, grievance officer, safety
│  ├─ (seo)/
│  │  ├─ trucks/[lane]/page.tsx    # "/trucks/rajkot-to-delhi": lane page (ISR, live listings)
│  │  ├─ transporters/[city]/page.tsx   # "Transporters in Rajkot"
│  │  └─ sitemap.ts · robots.ts    # Sitemap index for thousands of lane/city pages
│  ├─ (public)/
│  │  ├─ search/page.tsx           # Search results: list + map toggle
│  │  ├─ truck/[id]/page.tsx       # Shareable truck listing (OG image for WhatsApp)
│  │  ├─ load/[id]/page.tsx        # Shareable load listing
│  │  └─ t/[slug]/page.tsx         # Public carrier profile
│  ├─ (auth)/
│  │  ├─ login/page.tsx            # Phone → OTP
│  │  ├─ onboarding/page.tsx       # Account type + minimal profile
│  │  └─ invite/[token]/page.tsx
│  ├─ (app)/                       # Logged-in area, layout with role-aware sidebar
│  │  ├─ dashboard/page.tsx        # Role-aware home
│  │  ├─ loads/                    # Customer: my load posts, new, quotes compare
│  │  ├─ find-loads/               # Carrier: search loads
│  │  ├─ trucks/                   # Carrier: my truck posts, new post
│  │  ├─ routes/                   # Agency/driver: regular routes, bulk publisher
│  │  ├─ rates/                    # Rate cards, CSV import/export
│  │  ├─ fleet/vehicles/ · fleet/drivers/
│  │  ├─ enquiries/[id]/           # Inbox + chat + quotes
│  │  ├─ bookings/[id]/            # Booking detail, timeline, LR, POD
│  │  ├─ alerts/                   # Saved searches
│  │  ├─ reviews/
│  │  ├─ documents/                # Expiring documents, verification
│  │  ├─ team/                     # Agency members & invites
│  │  ├─ reports/                  # Agency reports
│  │  ├─ notifications/
│  │  └─ settings/                 # Profile, business, preferences, privacy, sessions
│  ├─ api/og/route.tsx             # Dynamic share images
│  └─ layout.tsx · error.tsx · not-found.tsx
├─ features/                       # Domain logic + components by feature
│  ├─ search/ · truck-posts/ · load-posts/ · routes/ · rates/ · fleet/
│  ├─ enquiries/ · chat/ · quotes/ · bookings/ · reviews/ · auth/ · onboarding/
│  └─ each: components/, hooks/, schemas.ts (re-export from contracts), utils.ts
├─ components/                     # App-level shared components (layout, nav, empty states)
├─ lib/                            # api client setup, auth session, socket, analytics
└─ styles/
```

**Key decisions**

| Topic | Choice |
|---|---|
| Rendering | Marketing & SEO pages: static/ISR (fast, crawlable). App area: client components with TanStack Query |
| Server state | TanStack Query via `@tx/api-client` hooks (`useSearchTrucks`, `useCreateTruckPost`…) |
| Local UI state | Zustand (small stores) or React state |
| Forms | React Hook Form + Zod resolver using schemas from `@tx/contracts` |
| Auth | Access token in memory; refresh token in httpOnly Secure SameSite=Lax cookie set by API; middleware protects `(app)` routes |
| Real-time | Socket.IO client in a provider; events invalidate React Query caches |
| Maps | `@vis.gl/react-google-maps`, loaded only in map view (cost + speed) |
| Tables | TanStack Table (agency fleet, rate cards, bookings) |
| Charts | Recharts |
| i18n | next-intl with messages from `@tx/i18n` |
| SEO | Metadata API, JSON-LD (Organization, Service, BreadcrumbList), canonical URLs, sitemap index |
| Analytics | PostHog (events: search, contact_reveal, enquiry_sent, quote_accepted…) |
| Errors | Sentry |

## 3. Admin panel: `apps/admin`

Separate Next.js app so admin code never ships to users. Detail in [11-admin-panel.md](11-admin-panel.md).

```
apps/admin/src/
├─ app/
│  ├─ login/ · 2fa/
│  └─ (console)/
│     ├─ page.tsx                     # KPI dashboard
│     ├─ users/ · orgs/[id]/
│     ├─ verification/                # Queue + review screen
│     ├─ fleet/vehicles/ · fleet/drivers/ · documents/
│     ├─ listings/truck-posts/ · listings/load-posts/ · listings/routes/ · moderation/
│     ├─ enquiries/ · bookings/[id]/
│     ├─ trust/reports/ · trust/signals/ · trust/blocklist/ · disputes/
│     ├─ reviews/
│     ├─ assist/                      # Assisted onboarding & imports
│     ├─ cms/pages/ · cms/faqs/ · cms/banners/ · cms/lane-pages/
│     ├─ master-data/places/ · vehicle-types/ · goods/ · pricing/ · diesel/
│     ├─ notifications/templates/ · notifications/broadcasts/
│     ├─ billing/plans/ (dormant)
│     ├─ settings/ · feature-flags/
│     ├─ staff/ · roles/
│     └─ audit/
├─ features/ · components/ · lib/
```

Permission-aware navigation: menu items and buttons render only when the admin has the permission (server still enforces).

## 4. Mobile app: `apps/mobile` (Expo)

```
apps/mobile/
├─ app/                               # Expo Router (file-based navigation)
│  ├─ _layout.tsx                     # Providers: query, auth, socket, theme, i18n, push
│  ├─ (auth)/
│  │  ├─ phone.tsx · otp.tsx · account-type.tsx · onboarding.tsx
│  ├─ (customer)/(tabs)/
│  │  ├─ index.tsx                    # Search home
│  │  ├─ my-loads.tsx
│  │  ├─ enquiries.tsx
│  │  ├─ bookings.tsx
│  │  └─ account.tsx
│  ├─ (carrier)/(tabs)/               # Agency & independent driver
│  │  ├─ index.tsx                    # Dashboard: today's enquiries, my trucks, quick actions
│  │  ├─ find-loads.tsx
│  │  ├─ post.tsx                     # Big "Post truck" action
│  │  ├─ enquiries.tsx
│  │  └─ account.tsx                  # + Fleet, Routes, Rates, Team (agency)
│  ├─ (driver)/(tabs)/                # Agency-linked driver: trip mode
│  │  ├─ index.tsx                    # Current trip with big status buttons
│  │  ├─ trips.tsx
│  │  └─ account.tsx
│  ├─ search/results.tsx · search/map.tsx
│  ├─ truck/[id].tsx · load/[id].tsx · carrier/[slug].tsx
│  ├─ enquiry/[id].tsx                # Chat + quotes
│  ├─ booking/[id].tsx                # Timeline, LR, POD camera
│  ├─ truck-post/new.tsx · load-post/new.tsx · route/new.tsx · routes/bulk.tsx
│  ├─ fleet/vehicles/… · fleet/drivers/…
│  ├─ notifications.tsx · alerts.tsx · documents.tsx · settings/…
│  └─ +not-found.tsx
├─ src/
│  ├─ features/                       # Same feature split as web (logic shared via packages)
│  ├─ components/                     # RN components: Button, Card, Sheet, PlacePicker, VehicleTypePicker…
│  ├─ lib/                            # api client, secure storage, push, deep links, upload queue
│  └─ theme/                          # NativeWind config from @tx/design-tokens
├─ app.config.ts                      # Expo config (env-based)
└─ eas.json                           # Build profiles: development, preview, production
```

**Key decisions**

| Topic | Choice |
|---|---|
| Navigation | Expo Router; the root layout picks the tab group by the current org type and member role |
| Styling | NativeWind (Tailwind syntax) using the same tokens as web |
| Lists | FlashList (fast on low-end phones) |
| Maps | react-native-maps (Google provider on Android), shown only on demand |
| Images & camera | expo-image (caching) · expo-image-picker / expo-camera; compress before upload (≤ 1600 px, ~70% quality) |
| Location | expo-location: one-shot for "use my location"; background only during active trip (P2) |
| Push | expo-notifications with FCM; notification tap → deep link |
| Offline | React Query persistence (last data shown offline); upload & status-update queue with retry |
| Storage | expo-secure-store for tokens; MMKV for non-secret cache |
| Updates | EAS Update channels: `preview`, `production`; native changes via store release |
| Min OS | Android 7+ (as supported by the chosen Expo SDK); iOS current − 2 |

## 5. Shared packages in detail

| Package | Contents | Used by |
|---|---|---|
| `@tx/contracts` | Zod schemas: `TruckPostCreate`, `SearchTrucksQuery`, `SearchTrucksResult`, enums mirroring DB, error codes | all |
| `@tx/api-client` | `createApiClient({ baseUrl, getToken })`, typed endpoints, React Query hooks + query keys, socket event types | web, admin, mobile |
| `@tx/design-tokens` | `tokens.ts` → Tailwind preset + RN theme object | web, admin, mobile |
| `@tx/ui` | Button, Input, Select, Combobox, DatePicker, Dialog, Sheet, Tabs, Table, Badge, Toast, Skeleton, EmptyState, StatCard, Timeline… | web, admin |
| `@tx/i18n` | `en/*.json` messages by namespace (common, search, fleet, bookings…) | web, mobile |
| `@tx/utils` | `formatINR(125000) → "₹1,25,000"`, `formatVehicleNo("GJ03AB1234") → "GJ 03 AB 1234"`, `isValidGSTIN()`, `isValidIndianMobile()`, IST date helpers | all |

## 6. Quality gates (all apps)

- TypeScript `strict` everywhere; no `any` in shared packages.
- ESLint + Prettier; import boundaries (apps cannot import from other apps).
- Unit tests: Vitest (web/admin/packages), Jest + React Native Testing Library (mobile).
- End-to-end: Playwright for web critical flows (search → enquiry → quote → booking); Maestro for mobile flows.
- Lighthouse CI on marketing & SEO pages (performance ≥ 90 on mobile).
- Accessibility checks (axe) in Playwright.
