# 11 — Admin Panel Architecture

## 1. Overview

| Item | Design |
|---|---|
| App | Separate Next.js app `apps/admin` on `admin.<domain>`, never bundled with the user website |
| API | `/admin/v1/*` on the same backend, separate guard (`AdminAuthGuard`), separate token audience |
| Login | Email + password (Argon2id) + **mandatory TOTP 2FA**; optional Google Workspace SSO later |
| Sessions | 8 hours max; idle timeout 30 min; logout everywhere on role change |
| Network | Optional IP allow-list (office/VPN) for Super Admin actions |
| Permissions | Role-based with fine-grained `resource:action` permissions; checked on **server**, mirrored in UI |
| Audit | Every admin write is audit-logged with before/after; PII reveals logged with reason |
| PII | Phone numbers & documents masked by default (`+91 98•••••210`); "Reveal" requires permission + reason |

## 2. Roles (system roles, editable by Super Admin)

| Role | Who | Key permissions |
|---|---|---|
| **Super Admin** | Founders | Everything, incl. `settings:write`, `staff:manage`, `billing:manage`, feature flags |
| **Admin (Ops Lead)** | Operations manager | All operational areas; cannot manage staff or platform settings |
| **Verification Officer** | Ops team | `verification:review`, `documents:read`, `orgs:read` |
| **Trust & Safety** | Ops team | `trust:manage`, `listings:moderate`, `reviews:moderate`, `disputes:manage`, `orgs:moderate` |
| **Support Agent** | Support team | `support:view-as`, `orgs:read`, `bookings:read`, `assist:write`, limited `pii:reveal` |
| **Content Manager** | Marketing | `cms:write`, `masterdata:read` |
| **Analyst** | Read-only | `metrics:read`, `audit:read` (no PII) |
| *(P2) Finance* | Accounts | `billing:manage`, payments & invoices |

Permission list (initial): `metrics:read`, `orgs:read`, `orgs:moderate`, `pii:reveal`, `verification:review`, `fleet:read`, `documents:read`, `listings:moderate`, `assist:write`, `bookings:read`, `trust:manage`, `disputes:manage`, `reviews:moderate`, `cms:write`, `masterdata:read`, `masterdata:write`, `notifications:write`, `billing:manage`, `settings:write`, `staff:manage`, `audit:read`, `support:view-as`.

## 3. Modules

### 3.1 Dashboard (KPIs)

| Group | Metrics (today · 7 d · 30 d, with trend) |
|---|---|
| Users | Total users; new sign-ups by type (customer / agency / driver); DAU / MAU by type |
| Supply | Agencies, independent drivers, vehicles (verified %), active truck posts, active regular routes |
| Demand | Active load posts, searches, searches with zero results (by lane) |
| Engagement | Contact reveals, enquiries, response rate, median first response time, quotes |
| Outcomes | Bookings created, completed, cancelled, disputed |
| Trust | Pending verifications, open reports, open trust signals, suspended accounts |
| Freshness | % truck posts confirmed in last 48 h |
| Revenue (P2) | MRR, active subscriptions, credits sold, featured listings |
| **Lane health** | Map + table: supply vs demand per lane, zero-result lanes (where to recruit carriers next) |

Charts: line (time series), bar (by type), funnel (search → contact → enquiry → quote → booking), India map heatmap (supply/demand by state/city).

### 3.2 Users & organisations

- Search by name, phone, GSTIN, vehicle number, LR number, booking number.
- **Organisation 360° view:** profile, members, fleet, documents, verification history, listings, enquiries, bookings, reviews, reports against/by, trust signals, related accounts (same phone/device/GST/RC), internal notes, audit trail.
- Actions: suspend (with reason & duration), ban, restore, reset verification, add note, merge duplicate (P2).
- **View as** (read-only, 30 min, audited) for support.

### 3.3 Verification queue

```
┌────────────── Verification #V-2291 · GSTIN · Agency "…" ──────────────┐
│ Document image (zoom/rotate)   │  Entered data       │  Provider result │
│                                │  GSTIN 24AAAC…1Z5   │  Active ✔        │
│  [ GST certificate photo ]     │  Legal name …       │  Name match 92%  │
│                                │  Address …          │  State GJ ✔      │
├────────────────────────────────┴─────────────────────┴──────────────────┤
│ Related: 0 other orgs with this GSTIN · account age 3 d · 2 listings    │
│ [Approve]  [Reject ▾ reason templates]  [Request better photo]  [Skip] │
└──────────────────────────────────────────────────────────────────────────┘
```

- Filters by type (GSTIN, PAN, DL, RC, Transporter ID), age, method (API failed / manual).
- SLA timer (target: decision within 24 h).
- Keyboard shortcuts for fast review.

### 3.4 Fleet & documents
Vehicles and drivers across the platform; cross-org duplicate RC/DL detection list; expiring documents report.

### 3.5 Listings moderation
- Queues: auto-flagged truck posts / load posts / routes / profiles with the **rule that fired** highlighted (e.g. "UPI ID in notes", "word 'advance token'", "12 posts in 10 min").
- Actions: approve, edit (with note to user), remove + warn, remove + suspend.

### 3.6 Enquiries & bookings
Read-only views for support and disputes: chat history (when a dispute or report exists), booking timeline, documents.

### 3.7 Trust & safety
- **Reports** queue (priority: advance-payment scams and goods-missing first).
- **Trust signals** from rules; mark reviewed/dismissed; tune rule thresholds (Super Admin).
- **Blocklist:** phone, GSTIN, PAN, vehicle number, device, IP, UPI ID (values stored hashed).
- **Appeals** handling.

### 3.8 Disputes
Case view: both parties' statements, evidence, booking timeline, chat; mediation notes; outcome; effect on trust score.

### 3.9 Reviews moderation
Flagged or reported reviews; hide/publish with reason; detect review rings (same device, reciprocal reviews).

### 3.10 Assisted onboarding & imports (growth team)
- Create an agency on behalf of an owner (records **consent**: who agreed, when, how).
- Post truck availability on behalf (source = `ADMIN_ASSISTED`, visible in audit).
- **Bulk import** vehicles, drivers, routes, rate cards from Excel/CSV with a validation preview (row errors shown before saving).

### 3.11 CMS & SEO
Pages (about, help, legal), blog, FAQs by audience, banners by placement, **lane pages** (headline + editorial text; listings on the page are live).

### 3.12 Master data
Places (add transport nagars, industrial areas; merge duplicates; aliases), pincode import, vehicle types (with images & capacities), goods categories, **pricing parameters** (per-km rate per vehicle type, minimum charge, backhaul factors), diesel prices by state.

### 3.13 Notifications
Templates per channel & language (with DLT template IDs / WhatsApp template names); **broadcasts** to segments (e.g. "agencies in Gujarat without routes") with scheduling and opt-out respect.

### 3.14 Billing (dormant → P2)
Plans & entitlements editor, subscriptions, credit adjustments, payments, GST invoices.

### 3.15 Settings & feature flags (Super Admin)
Matching weights & radii, limits (reveals/day, posts/day by verification tier), expiry durations, fraud rule thresholds, feature flags (`monetization`, `whatsapp.notifications`, `ptl`, `masked_calling`…), maintenance banner.

### 3.16 Staff, roles, audit
Staff accounts (invite, disable, reset 2FA), roles & permission matrix, **audit log explorer** (filter by actor, entity, action, date; export).

### 3.17 Support tools
Universal lookup (phone, vehicle no., LR no., booking no., GSTIN) → jump to the right record. Queue monitor (Bull Board) for background jobs.

## 4. Analytics implementation

| Stage | Approach |
|---|---|
| MVP | Nightly rollup tables (`daily_metrics`, `lane_daily_stats`) computed by the worker from the main DB/read replica; real-time counters for "today" from Redis |
| P2 | PostHog for product funnels and retention cohorts |
| P3 | Warehouse (ClickHouse or BigQuery) fed by change-data-capture for heavy analytics |

## 5. Admin security checklist

- 2FA mandatory, no shared accounts, least-privilege roles.
- Separate domain + strict CSP; no third-party scripts in admin.
- PII masked by default; reveal = permission + reason + audit entry.
- Destructive actions (ban, delete, settings change) require confirmation and are audit-logged.
- Exports watermarked with admin email and time; large exports need Super Admin approval.
- Admin activity anomaly alerts (e.g. > 50 PII reveals per hour).
