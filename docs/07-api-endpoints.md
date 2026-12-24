# 07 — API Endpoint Documentation

One REST API serves the website, the mobile app and the admin panel. In code, the API publishes a live **OpenAPI (Swagger)** document generated from the shared Zod contracts. This file is the design reference.

## 1. Conventions

| Topic | Rule |
|---|---|
| Base URL | `https://api.<domain>/api/v1` (user API) · `https://api.<domain>/admin/v1` (admin API) |
| Format | JSON, UTF-8, camelCase fields. Money as string decimals (`"25000.00"`) to avoid float errors |
| Auth | `Authorization: Bearer <accessToken>` (JWT, 15 min). Refresh via `/auth/refresh` |
| Org context | `X-Org-Id: <orgId>` header for users in more than one organisation (defaults to their primary org) |
| Pagination | Cursor-based: `?limit=20&cursor=<opaque>` → `{ data: [...], nextCursor }` |
| Filtering/sorting | Query params: `?status=ACTIVE&sort=-createdAt` |
| Idempotency | `Idempotency-Key` header required on create-booking, accept-quote, payments; replays return the first result |
| Errors | `{ "error": { "code": "QUOTE_EXPIRED", "message": "This quote has expired", "details": {...}, "requestId": "..." } }` with proper HTTP status |
| Rate limits | Headers `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`; `429` when exceeded |
| Dates | ISO 8601. Date-only fields `YYYY-MM-DD` (IST calendar) |
| Versioning | URL major version (`/v1`). Additive changes don't bump the version; mobile apps send `X-App-Version` and the API can return `426 Upgrade Required` for very old builds |
| Access levels below | 🌐 public · 🔑 any logged-in user · 👤 customer · 🚚 carrier (agency or independent driver) · 🏢 agency only · 🧑‍✈️ agency driver · 🛡️ admin (with permission) |

## 2. Auth & account

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/auth/otp/request` | 🌐 | Send OTP `{ phone }` (rate-limited; CAPTCHA after threshold) |
| POST | `/auth/otp/verify` | 🌐 | `{ phone, otp, device }` → tokens + `isNewUser` |
| POST | `/auth/refresh` | 🌐 | Rotate refresh token (cookie on web, body on mobile) |
| POST | `/auth/logout` | 🔑 | Revoke current session |
| GET | `/auth/sessions` | 🔑 | List sessions/devices |
| DELETE | `/auth/sessions/:id` | 🔑 | Revoke a session · `DELETE /auth/sessions` = all others |
| GET | `/me` | 🔑 | Profile + memberships + current org + entitlements |
| PATCH | `/me` | 🔑 | Update name, email, locale, avatar |
| POST | `/me/devices` | 🔑 | Register push token `{ platform, pushToken, appVersion }` |
| GET/PUT | `/me/notification-preferences` | 🔑 | Per category × channel; quiet hours |
| POST | `/me/consents` | 🔑 | Record consent (purpose, version, granted) |
| POST | `/me/data-export` | 🔑 | Request a copy of my data (emailed / downloadable link) |
| DELETE | `/me` | 🔑 | Request account deletion (OTP confirm; 7-day grace) |
| GET | `/me/referral` | 🔑 | My referral code + stats |

## 3. Organisations, team, onboarding

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/orgs` | 🔑 | Create org `{ type: CUSTOMER|AGENCY|INDEPENDENT_DRIVER, name, basePlaceId, ... }` (onboarding) |
| GET | `/orgs/current` | 🔑 | Current org full profile + completeness |
| PATCH | `/orgs/current` | Owner/Manager | Update profile (about, address, service states, logo, GSTIN…) |
| GET | `/orgs/current/members` | 🏢 | Team list |
| POST | `/orgs/current/invites` | Owner/Manager | Invite `{ phone, role }` → SMS/WhatsApp link |
| DELETE | `/orgs/current/invites/:id` | Owner/Manager | Revoke invite |
| POST | `/invites/accept` | 🔑 | `{ token }` join org |
| PATCH | `/orgs/current/members/:userId` | Owner | Change role |
| DELETE | `/orgs/current/members/:userId` | Owner/Manager | Remove member |
| GET | `/orgs/current/checklist` | 🔑 | Onboarding checklist status |

## 4. Verification & documents

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/uploads/presign` | 🔑 | `{ type, mimeType, sizeBytes }` → `{ uploadUrl, storageKey, expiresIn }` |
| POST | `/documents` | 🔑 | Confirm upload `{ storageKey, type, entityType, entityId, validTill?, documentNumber? }` |
| GET | `/documents/:id/url` | owner / admin | Short-lived signed URL (5 min) |
| DELETE | `/documents/:id` | owner | Soft delete |
| GET | `/documents?expiringWithinDays=30` | 🚚 | Expiring documents for my org |
| POST | `/verifications` | 🔑 | Request `{ subjectType, subjectId, type, documentIds[], number }` |
| GET | `/verifications?subjectType=&subjectId=` | 🔑 | Status of my verifications |

## 5. Master data (cached, public)

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/places/autocomplete?q=rajk&limit=8` | 🌐 | City/town/hub search (trigram), popular first |
| GET | `/places/:idOrSlug` | 🌐 | Place details |
| GET | `/places/reverse?lat=&lng=` | 🌐 | Nearest place for GPS position |
| GET | `/pincodes/:code` | 🌐 | Pincode → place, district, state |
| GET | `/states` | 🌐 | States & UTs |
| GET | `/vehicle-types` | 🌐 | Catalogue with images, capacities |
| GET | `/goods-categories` | 🌐 | Tree |
| GET | `/app-config` | 🌐 | Feature flags visible to clients, min app version, support contacts |

## 6. Fleet

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/vehicles` | 🚚 | List with filters (status, type, verification) |
| POST | `/vehicles` | 🚚 | Add vehicle (number validated; duplicate warning) |
| POST | `/vehicles/bulk` | 🏢 | CSV/XLSX import → validation report → confirm |
| GET | `/vehicles/:id` | 🚚 | Details + documents + current post |
| PATCH | `/vehicles/:id` | 🚚 | Update |
| PATCH | `/vehicles/:id/status` | 🚚 | `ACTIVE | ON_TRIP | IN_MAINTENANCE | INACTIVE` |
| DELETE | `/vehicles/:id` | Owner/Manager | Remove (soft) |
| GET | `/drivers` | 🏢 | List |
| POST | `/drivers` | 🏢 | Add driver (with or without app) |
| PATCH | `/drivers/:id` | 🏢 | Update; link vehicle `{ vehicleId }` |
| POST | `/drivers/:id/invite` | 🏢 | Send app invite |
| DELETE | `/drivers/:id` | 🏢 | Remove |
| GET/PATCH | `/driver-profile` | independent driver | Own driver profile (DL, experience, languages) |

## 7. Supply: regular routes, rate cards, truck posts

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/routes` | 🚚 | My routes |
| POST | `/routes` | 🚚 | Create route `{ originPlaceId, destinationPlaceId, stops[], frequency, daysOfWeek, departureTime, transitDays, vehicleTypeIds, acceptsEnRoute, maxDetourKm, maxExtensionKm }` |
| POST | `/routes/bulk` | 🏢 | One origin → many destinations, or CSV; returns per-row result |
| PATCH | `/routes/:id` | 🚚 | Update |
| PATCH | `/routes/:id/status` | 🚚 | `ACTIVE | PAUSED | ARCHIVED` |
| GET | `/rate-cards` | 🚚 | My rate cards (filter by lane, vehicle type) |
| POST | `/rate-cards` | 🚚 | Create |
| POST | `/rate-cards/bulk` | 🏢 | CSV import |
| GET | `/rate-cards/export` | 🏢 | CSV export |
| PATCH/DELETE | `/rate-cards/:id` | 🚚 | Update / deactivate |
| GET | `/truck-posts` | 🚚 | My truck posts |
| POST | `/truck-posts` | 🚚 | Post available truck (see example §15) |
| GET | `/truck-posts/:id` | 🌐 | Public listing (no phone number) |
| PATCH | `/truck-posts/:id` | 🚚 | Edit |
| POST | `/truck-posts/:id/confirm` | 🚚 | "Still available" (freshness) |
| POST | `/truck-posts/:id/repost` | 🚚 | Repost expired with new dates |
| PATCH | `/truck-posts/:id/status` | 🚚 | Pause / mark booked / cancel |

## 8. Demand: load posts & alerts

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/load-posts` | 👤 | My load posts |
| POST | `/load-posts` | 👤 | Post load requirement |
| POST | `/load-posts/:id/duplicate` | 👤 | Copy as new |
| GET | `/load-posts/:id` | 🌐 (limited) / 🔑 (full) | Public view hides customer identity until login |
| PATCH | `/load-posts/:id` | 👤 | Edit |
| PATCH | `/load-posts/:id/status` | 👤 | Close / cancel |
| GET/POST | `/alerts` | 🔑 | Saved searches with alert channels |
| PATCH/DELETE | `/alerts/:id` | 🔑 | Update / delete |

## 9. Search, matching & pricing

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/search/trucks` | 🌐 (rate-limited) | Params: `origin` (placeId or lat,lng), `destination`, `date`, `flexDays`, `vehicleTypeIds`, `weightKg`, `loadType`, `verifiedOnly`, `sort`. Returns grouped results (DIRECT, EN_ROUTE, EXTENSION, OPEN_DESTINATION, REGULAR_ROUTE) |
| GET | `/search/loads` | 🚚 | Loads for carriers: `origin`, `destination?`, `date`, `vehicleTypeId`, `nearMe=lat,lng`, `onMyRoute=truckPostId` |
| GET | `/search/carriers` | 🌐 | Agencies by city / lane / vehicle type |
| GET | `/pricing/estimate` | 🌐 | `origin`, `destination`, `vehicleTypeId`, `weightKg` → indicative range + basis |
| GET | `/lanes/:slug` | 🌐 | SEO lane data ("rajkot-to-delhi"): stats, live listings, carriers, price range |
| GET | `/carriers/:slug` | 🌐 | Public profile: fleet summary, routes, badges, rating, response time |
| GET | `/carriers/:slug/reviews` | 🌐 | Paged reviews |

## 10. Connect: contacts, enquiries, chat, quotes

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/contacts/reveal` | 🔑 | `{ contextType, contextId }` → `{ phone, whatsappPhone, safetyTip }`; quota-checked, logged |
| POST | `/enquiries` | 🔑 | Create; `toOrgIds[]` (max 5) for multi-carrier; links to truckPost / route / loadPost |
| GET | `/enquiries?box=inbox|sent&status=` | 🔑 | Inbox / sent list with unread counts |
| GET | `/enquiries/:id` | participant | Details |
| POST | `/enquiries/:id/read` | participant | Mark read |
| POST | `/enquiries/:id/decline` | participant | Decline with reason |
| POST | `/enquiries/:id/cancel` | sender | Withdraw |
| GET | `/enquiries/:id/messages?cursor=` | participant | Chat history |
| POST | `/enquiries/:id/messages` | participant | Send text / image / document / location |
| POST | `/enquiries/:id/quotes` | 🚚 participant | Send quote `{ amount, inclusions, gstMode, advancePercent, transitDays, validUntil, terms }` |
| POST | `/quotes/:id/withdraw` | 🚚 | Withdraw quote |
| POST | `/quotes/:id/accept` | 👤 participant | Accept → creates booking (idempotent) |
| POST | `/quotes/:id/reject` | 👤 participant | Reject with optional reason |
| GET | `/load-posts/:id/quotes` | 👤 | All quotes for a load (comparison view) |

## 11. Bookings

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/bookings?role=customer|carrier&status=` | 🔑 | List |
| POST | `/bookings` | 🚚 | **Direct entry** (offline deal; off-platform customer allowed) |
| GET | `/bookings/:id` | participant / assigned driver | Details + timeline |
| POST | `/bookings/:id/assign` | 🚚 | `{ vehicleId, driverId }` |
| POST | `/bookings/:id/status` | 🚚 / 🧑‍✈️ | `{ status, note?, lat?, lng? }` (allowed transitions only) |
| POST | `/bookings/:id/lr` | 🚚 | Generate LR PDF (agency series) → document |
| PUT | `/bookings/:id/eway-bill` | participant | `{ number, validUntil }` |
| POST | `/bookings/:id/pod` | 🚚 / 🧑‍✈️ | Attach POD document(s) |
| POST | `/bookings/:id/confirm-delivery` | 👤 | Customer confirms → COMPLETED |
| PUT | `/bookings/:id/payment` | participant | Record advance / full payment (declared, off-platform) |
| POST | `/bookings/:id/cancel` | participant | `{ reason }` |
| POST | `/bookings/:id/disputes` | participant | Open dispute |
| GET | `/bookings/:id/documents` | participant | LR, POD, e-way bill, photos |
| GET | `/driver/trips?status=active|upcoming|past` | 🧑‍✈️ | Agency driver's trips |

## 12. Reviews, reports, blocks

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | `/bookings/:id/review` | participant (after COMPLETED) | `{ rating, tags[], comment }` |
| POST | `/reviews/:id/reply` | reviewee | Public reply |
| POST | `/reports` | 🔑 | `{ targetType, targetId, reason, description, evidenceDocumentIds }` |
| GET | `/reports/mine` | 🔑 | My reports & status |
| POST | `/blocks` | 🔑 | Block an organisation |
| DELETE | `/blocks/:orgId` | 🔑 | Unblock |

## 13. Notifications & dashboard

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/notifications?cursor=` | 🔑 | Notification centre |
| POST | `/notifications/read` | 🔑 | `{ ids[] }` or `{ all: true }` |
| GET | `/notifications/unread-count` | 🔑 | Badge count |
| GET | `/dashboard/summary` | 🔑 | Role-aware KPIs (listings, enquiries, response rate, bookings, views) |
| GET | `/dashboard/reports/bookings?from=&to=&groupBy=lane|vehicle` | 🏢 | Agency reports (+ CSV export) |

## 14. Admin API (`/admin/v1`)

All endpoints require admin auth + specific permission. Every write is audit-logged.

| Area | Endpoints (summary) | Permission |
|---|---|---|
| Auth | `POST /auth/login` (email+password) · `POST /auth/totp/verify` · `POST /auth/refresh` · `POST /auth/logout` | none |
| Dashboard | `GET /metrics/overview` · `GET /metrics/timeseries?metric=&from=&to=` · `GET /metrics/lanes` (supply/demand) | `metrics:read` |
| Users & orgs | `GET /users` · `GET /users/:id` · `GET /orgs` · `GET /orgs/:id` · `POST /orgs/:id/suspend` · `POST /orgs/:id/ban` · `POST /orgs/:id/restore` · `POST /orgs/:id/notes` · `POST /users/:id/reveal-phone` | `orgs:read`, `orgs:moderate`, `pii:reveal` |
| Verification | `GET /verifications?status=PENDING&type=` · `POST /verifications/:id/approve` · `POST /verifications/:id/reject` · `POST /verifications/:id/recheck` | `verification:review` |
| Fleet & documents | `GET /vehicles` · `GET /drivers` · `GET /documents?expiring=` · `GET /documents/:id/url` | `fleet:read`, `documents:read` |
| Listings | `GET /truck-posts` · `GET /load-posts` · `GET /routes` · `POST /{type}/:id/remove` · `POST /{type}/:id/restore` · `GET /moderation/queue` | `listings:moderate` |
| Assisted posting | `POST /assist/orgs` (create on behalf, with consent record) · `POST /assist/truck-posts` · `POST /assist/import` (fleet/routes CSV) | `assist:write` |
| Enquiries & bookings | `GET /enquiries` · `GET /bookings` · `GET /bookings/:id` | `bookings:read` |
| Trust & safety | `GET /reports` · `POST /reports/:id/assign` · `POST /reports/:id/resolve` · `GET /trust-signals` · `POST /trust-signals/:id/review` · `GET/POST/DELETE /blocklist` | `trust:manage` |
| Disputes | `GET /disputes` · `POST /disputes/:id/assign` · `POST /disputes/:id/resolve` | `disputes:manage` |
| Reviews | `GET /reviews?status=` · `POST /reviews/:id/hide` · `POST /reviews/:id/publish` | `reviews:moderate` |
| CMS & SEO | CRUD `/cms/pages`, `/cms/faqs`, `/cms/banners`, `/cms/lane-pages` | `cms:write` |
| Master data | CRUD `/places`, `/pincodes` (import), `/vehicle-types`, `/goods-categories`, `/pricing-parameters`, `/diesel-prices` | `masterdata:write` |
| Notifications | CRUD `/notification-templates` · `POST /broadcasts` (segment, channel, schedule) | `notifications:write` |
| Billing (dormant) | CRUD `/plans` · `GET /subscriptions` · `POST /credits/adjust` · `GET /payments` | `billing:manage` |
| Settings | `GET/PUT /settings/:key` · `GET/PUT /feature-flags/:key` | `settings:write` (Super Admin) |
| Staff | CRUD `/staff` · CRUD `/roles` · `POST /staff/:id/reset-2fa` | `staff:manage` (Super Admin) |
| Audit | `GET /audit-logs?actor=&entity=&from=&to=` · export | `audit:read` |
| Support | `GET /support/lookup?q=` (phone, vehicle no., LR no., booking no.) · `POST /support/view-as/:orgId` (read-only, time-limited, audited) | `support:view-as` |

## 15. Example: post an empty truck

```http
POST /api/v1/truck-posts
Authorization: Bearer eyJ...
Content-Type: application/json

{
  "vehicleId": "01941c7e-...",
  "origin": { "placeId": "0193f2aa-...(Delhi)" },
  "destination": { "placeId": "0193f2ab-...(Rajkot)" },
  "anyDestination": false,
  "availableFrom": "2026-12-26",
  "availableTo": "2026-12-28",
  "capacityKg": 9000,
  "expectedRate": "25000.00",
  "negotiable": true,
  "acceptsEnRoute": true,
  "maxDetourKm": 60,
  "maxExtensionKm": 150,
  "notes": "Closed body, tarpaulin available"
}
```

```http
201 Created
{
  "data": {
    "id": "01941c80-...",
    "status": "ACTIVE",
    "lane": { "distanceKm": "1098.40", "durationMinutes": 1260 },
    "expiresAt": "2026-12-29T06:30:00.000Z",
    "shareUrl": "https://<domain>/truck/01941c80-...",
    "matches": { "openLoadPosts": 4, "alertSubscribers": 11 }
  }
}
```

## 16. Example: search response (shape)

```json
{
  "query": { "origin": "Rajkot", "destination": "Dehradun", "date": "2026-12-28", "weightKg": 2000 },
  "indicativePrice": { "min": "38000", "max": "46000", "basis": "PLATFORM_ESTIMATE", "label": "Indicative" },
  "groups": [
    { "type": "DIRECT", "items": [ { "kind": "TRUCK_POST", "id": "…", "carrier": { "name": "…", "badges": ["GST","RC"], "rating": 4.6, "responseMinutes": 25 }, "vehicleType": "20 ft open", "date": "2026-12-28", "price": { "amount": "42000", "basis": "CARRIER_EXPECTED" }, "match": { "score": 91 } } ] },
    { "type": "EXTENSION", "items": [ { "kind": "TRUCK_POST", "id": "…", "route": "Rajkot → Delhi", "match": { "extraKm": 252, "score": 74 } } ] },
    { "type": "REGULAR_ROUTE", "items": [ { "kind": "ROUTE", "id": "…", "schedule": "Mon, Thu", "price": { "amount": "44000", "basis": "AGENCY_RATE_CARD" } } ] }
  ],
  "nextCursor": null
}
```

## 17. Real-time (Socket.IO)

| Direction | Event | Payload |
|---|---|---|
| server → client | `notification.new` | notification object |
| server → client | `enquiry.new` / `enquiry.updated` | enquiry summary |
| server → client | `message.new` / `message.read` | message / read marker |
| server → client | `quote.new` / `quote.updated` | quote |
| server → client | `booking.updated` | booking status + event |
| client → server | `enquiry.join` / `enquiry.leave` | `{ enquiryId }` (permission-checked) |
| client → server | `typing` | `{ enquiryId }` |

## 18. Webhooks (incoming)

| Path | From | Purpose | Security |
|---|---|---|---|
| `POST /webhooks/whatsapp` | Meta | Delivery status, button replies ("Still available? Yes") | Signature verification (app secret) |
| `POST /webhooks/sms` | SMS provider | Delivery reports | Shared secret / IP allow-list |
| `POST /webhooks/razorpay` | Razorpay (P2) | Payment & subscription events | HMAC signature; idempotent processing |
| `POST /webhooks/verification` | Verification provider | Async results | Signature |
