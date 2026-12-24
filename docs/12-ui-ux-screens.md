# 12 — UI/UX Design System & Screen List

## 1. Design principles

1. **Search first.** The search box (From → To → Date → Vehicle) is the hero of the product on every platform.
2. **Trust is visible.** Badges, rating, response time and "member since" appear on every listing card.
3. **One primary action per screen.** "Post truck", "Send enquiry", "Accept quote" are always obvious.
4. **Driver mode is different.** Big buttons, pictures of vehicle types, minimal typing, works on weak networks.
5. **Indicative vs confirmed is never confused.** Indicative prices are outlined grey chips with "≈"; confirmed quotes are solid cards with a ✔ and validity time.
6. **Indian formats everywhere.** ₹1,25,000 · 26 Dec 2026 · GJ 03 AB 1234 · 24-hour or 12-hour IST.
7. **Fast on cheap phones.** Skeleton loaders, small images, no heavy animations.

## 2. Design tokens (in `packages/design-tokens`)

| Token | Value | Use |
|---|---|---|
| `color.primary` | `#1F4FD1` | Main actions, links, active tabs |
| `color.primary.hover` | `#1A43B3` | |
| `color.primary.soft` | `#EEF3FF` | Selected rows, info backgrounds |
| `color.accent` | `#F59E0B` | Highlights, "New", featured (P2) |
| `color.ink` | `#0F172A` | Main text |
| `color.ink.secondary` | `#475569` | Secondary text |
| `color.ink.muted` | `#94A3B8` | Hints, placeholders |
| `color.bg` | `#F8FAFC` | App background |
| `color.surface` | `#FFFFFF` | Cards, sheets |
| `color.border` | `#E2E8F0` | Dividers, inputs |
| `color.success` | `#15803D` | Verified, delivered, confirmed quote |
| `color.warning` | `#B45309` | Expiring documents, stale listing |
| `color.danger` | `#B91C1C` | Errors, cancel, report, safety warnings |
| `color.info` | `#0369A1` | Tips |
| `radius.sm / md / lg` | 6 / 10 / 16 px | Inputs / cards / sheets |
| `space` | 4-pt scale (4, 8, 12, 16, 24, 32, 48) | |
| `font.family` | Inter (UI); Noto Sans Devanagari / Gujarati when Hindi/Gujarati are added | |
| `font.size` | 12 · 14 · 16 (body) · 18 · 20 · 24 · 30 · 36 | |
| `font.numeric` | Tabular figures for prices & tables | |
| `elevation` | 0 (flat) · 1 (cards) · 2 (sheets/menus) | |
| `touch.min` | 48 dp (driver screens 56 dp) | |

Accessibility: text contrast ≥ 4.5:1; never colour-only status (always icon + text); focus rings on web; screen-reader labels.

## 3. Core components

**Inputs:** PlacePicker (autocomplete with recent & popular cities, "use my location") · DateRangePicker (quick chips: Today, Tomorrow, This week) · VehicleTypePicker (grid with pictures & capacity) · WeightInput (kg / tonnes toggle) · PhoneInput (+91) · OTPInput · VehicleNumberInput (auto-format) · MoneyInput (₹, lakh format) · FileUpload / CameraCapture.

**Display:** ListingCard (truck / load / route variants) · CarrierBadgeRow · RatingStars · PriceChip (indicative) · QuoteCard (confirmed) · StatusPill · BookingTimeline · MatchTag ("Direct", "On your route", "+250 km extension", "Regular · Mon/Thu") · SafetyTip banner · EmptyState with action · StatCard · DataTable · Chart wrappers.

**Containers:** AppShell (sidebar web / tabs mobile) · BottomSheet (mobile) · Dialog · Drawer · Stepper (multi-step forms) · Toast.

## 4. Key screen sketches

### 4.1 Mobile search home (customer)

```
┌──────────────────────────────┐
│  Find a truck               🔔│
│ ┌──────────────────────────┐ │
│ │ ● From   Rajkot, GJ      │ │
│ │ │                     ⇅  │ │
│ │ ● To     Dehradun, UK    │ │
│ ├──────────────────────────┤ │
│ │ 📅 28 Dec  │ ⚖ 2,000 kg  │ │
│ │ 🚚 Open truck · FTL      │ │
│ └──────────────────────────┘ │
│ [      Search trucks       ] │
│                              │
│  Or  [+ Post your load]      │
│                              │
│  Popular routes              │
│  Rajkot→Delhi  Surat→Mumbai  │
│  Morbi→Jaipur  …             │
│                              │
│  ✔ Verified transporters     │
│  ✔ Compare quotes free       │
├──────────────────────────────┤
│ Search  My loads  Enquiries  Bookings  Me │
└──────────────────────────────┘
```

### 4.2 Result card

```
┌────────────────────────────────────────────┐
│ [On your route · +250 km]        ≈ ₹42,000 │
│ Example Roadlines            ★ 4.6 (38)    │
│ ✔ GST  ✔ RC   Replies in ~25 min · Since 2009│
│ 20 ft open · 9 T · Rajkot → Delhi          │
│ Available 27–29 Dec                        │
│ [ Call ]  [ WhatsApp ]  [ Send enquiry ]   │
└────────────────────────────────────────────┘
```

### 4.3 Driver "Post truck" (3 steps, < 60 s)

```
Step 1/3  Where is your truck?      Step 2/3  Where to?             Step 3/3  When & rate
[📍 Delhi (current location) ✓]     ( ) Rajkot  ← home              📅 26 Dec – 28 Dec
Vehicle: GJ 03 AB 1234 · 20 ft ✓    ( ) Any destination             ₹ 25,000  ☐ Negotiable
                                    ( ) Choose states…               Can go extra: [ 150 km ▾]
[ Next ]                            [ Next ]                         [ Post now ]
```

### 4.4 Agency dashboard (web)

```
┌ Sidebar ──────┐┌──────────────────────────────────────────────────────────┐
│ Dashboard     ││ Good morning, Vikram                     [+ Post truck]   │
│ Enquiries (6) ││ ┌──────────┐┌──────────┐┌──────────┐┌──────────┐          │
│ Bookings      ││ │New enq. 6││Live posts││Resp. 82% ││Bookings 14│          │
│ Find loads    ││ └──────────┘└──────────┘└──────────┘└──────────┘          │
│ Trucks        ││ Needs attention: 2 RC expiring · 3 posts stale · GST pending│
│ Routes        ││ ┌ Latest enquiries ───────────────┐┌ Fleet status ───────┐ │
│ Rates         ││ │ Morbi→Jaipur 12T · 2 Jan · New  ││ ■ 7 available       │ │
│ Fleet         ││ │ Rajkot→Pune 9T · 30 Dec · Quoted││ ■ 4 on trip         │ │
│ Team          ││ └─────────────────────────────────┘│ ■ 1 maintenance     │ │
│ Reports       ││ ┌ Loads matching your trucks ──────────────────────────┐ │
│ Settings      ││ │ …                                                     │ │
└───────────────┘└──────────────────────────────────────────────────────────┘
```

## 5. Complete screen list

Platforms: **W** = website, **A** = mobile app, **Adm** = admin. Phase: MVP unless marked.

### 5.1 Public & marketing

| ID | Screen | Platform |
|---|---|---|
| S-01 | Home (hero search, popular lanes, how it works, trust, app download) | W (A: search home) |
| S-02 | For transporters (agency landing) | W |
| S-03 | For drivers (landing + app download) | W |
| S-04 | Lane page "Rajkot to Delhi truck" (SEO, live listings) | W |
| S-05 | City page "Transporters in Rajkot" (SEO) | W |
| S-06 | Search results: list | W, A |
| S-07 | Search results: map | W, A |
| S-08 | Truck listing detail | W, A |
| S-09 | Load listing detail | W, A |
| S-10 | Regular route detail | W, A |
| S-11 | Carrier public profile | W, A |
| S-12 | Reviews list | W, A |
| S-13 | Help centre & FAQs | W, A |
| S-14 | Blog list & article | W |
| S-15 | Legal: terms, privacy, grievance officer, safety guide | W, A |
| S-16 | Contact & support | W, A |

### 5.2 Auth & onboarding

| ID | Screen | Platform |
|---|---|---|
| S-17 | Phone number entry | W, A |
| S-18 | OTP verification | W, A |
| S-19 | Privacy notice & consent | W, A |
| S-20 | Account type selection (send goods / agency / driver) | W, A |
| S-21 | Customer onboarding | W, A |
| S-22 | Agency onboarding | W, A |
| S-23 | Independent driver onboarding (incl. vehicle) | W, A |
| S-24 | Invite accept | W, A |
| S-25 | App splash, force-update, maintenance | A |

### 5.3 Customer

| ID | Screen | Platform |
|---|---|---|
| S-26 | Customer home (search, recent searches, active loads) | W, A |
| S-27 | Post load (stepper) | W, A |
| S-28 | My load posts | W, A |
| S-29 | Load post detail + quotes received | W, A |
| S-30 | Quote comparison | W, A |
| S-31 | Send enquiry sheet (1–5 carriers) | W, A |
| S-32 | Saved searches & alerts | W, A |
| S-33 | Favourite carriers (P2) | W, A |

### 5.4 Carrier: agency & independent driver

| ID | Screen | Platform |
|---|---|---|
| S-34 | Carrier dashboard | W, A |
| S-35 | Post truck (quick 3-step) | W, A |
| S-36 | My truck posts | W, A |
| S-37 | Truck post detail (views, enquiries, freshness) | W, A |
| S-38 | Find loads (list / map, "on my way home") | W, A |
| S-39 | Regular routes list | W, A |
| S-40 | Route create / edit (via cities, schedule) | W, A |
| S-41 | Bulk route publisher (one origin → many destinations, CSV) | W (A: simplified) |
| S-42 | Rate cards list | W, A |
| S-43 | Rate card editor + CSV import/export | W (A: edit only) |
| S-44 | Vehicles list | W, A |
| S-45 | Vehicle add / edit + documents | W, A |
| S-46 | Drivers list (agency) | W, A |
| S-47 | Driver add / edit (agency) | W, A |
| S-48 | Team & invites (agency) | W, A |
| S-49 | Documents & expiry centre | W, A |
| S-50 | Verification centre (badges, submit GST/DL/RC) | W, A |
| S-51 | Business profile editor | W, A |
| S-52 | Agency reports | W (A: summary) |
| S-53 | Independent driver profile (DL, experience) | W, A |

### 5.5 Shared logged-in

| ID | Screen | Platform |
|---|---|---|
| S-54 | Enquiry inbox (received / sent) | W, A |
| S-55 | Chat thread with quote cards | W, A |
| S-56 | Send quote form | W, A |
| S-57 | Contact reveal sheet with safety tip | W, A |
| S-58 | Bookings list | W, A |
| S-59 | Booking detail (timeline, parties, documents) | W, A |
| S-60 | Direct booking entry (carrier) | W, A |
| S-61 | Assign vehicle & driver | W, A |
| S-62 | LR preview / print / share | W, A |
| S-63 | POD upload (camera) | W, A |
| S-64 | E-way bill entry | W, A |
| S-65 | Cancel booking | W, A |
| S-66 | Dispute form & status | W, A |
| S-67 | Write review | W, A |
| S-68 | Report form | W, A |
| S-69 | Notification centre | W, A |
| S-70 | Settings: profile & business | W, A |
| S-71 | Settings: notification preferences | W, A |
| S-72 | Settings: privacy & data (export, delete), sessions | W, A |
| S-73 | Org switcher | W, A |
| S-74 | Refer & invite | W, A |
| S-75 | Empty, error, offline & permission states | W, A |

### 5.6 Agency driver (trip mode)

| ID | Screen | Platform |
|---|---|---|
| S-76 | Current trip: big status buttons | A (W basic) |
| S-77 | My trips | A |
| S-78 | Trip detail (pickup/drop contacts, open in Maps) | A |
| S-79 | Live tracking consent & status (P2) | A |

### 5.7 Billing (P2)

| ID | Screen | Platform |
|---|---|---|
| S-80 | Plans & pricing | W, A |
| S-81 | Subscription & GST invoices | W, A |
| S-82 | Credits wallet | W, A |
| S-83 | Feature a listing | W, A |

### 5.8 Admin

| ID | Screen | ID | Screen |
|---|---|---|---|
| A-01 | Login | A-25 | Reviews moderation |
| A-02 | 2FA setup / verify | A-26 | Assisted onboarding |
| A-03 | KPI dashboard | A-27 | Bulk import (preview & confirm) |
| A-04 | Users list | A-28 | CMS pages & blog |
| A-05 | Organisations list | A-29 | FAQs |
| A-06 | Organisation 360° | A-30 | Banners |
| A-07 | Verification queue | A-31 | Lane pages (SEO) |
| A-08 | Verification review | A-32 | Places & pincodes |
| A-09 | Vehicles | A-33 | Vehicle types |
| A-10 | Drivers | A-34 | Goods categories |
| A-11 | Documents & expiry | A-35 | Pricing parameters & diesel prices |
| A-12 | Moderation queue | A-36 | Notification templates |
| A-13 | Truck posts | A-37 | Broadcasts |
| A-14 | Load posts | A-38 | Plans & entitlements (dormant) |
| A-15 | Routes | A-39 | Subscriptions & payments (P2) |
| A-16 | Enquiries | A-40 | Platform settings |
| A-17 | Bookings | A-41 | Feature flags |
| A-18 | Booking detail | A-42 | Staff |
| A-19 | Reports queue | A-43 | Roles & permissions |
| A-20 | Report detail | A-44 | Audit log |
| A-21 | Trust signals | A-45 | Support lookup / view-as |
| A-22 | Blocklist | A-46 | Lane analytics (supply vs demand map) |
| A-23 | Disputes | A-47 | Background job monitor |
| A-24 | Dispute detail | | |

**Total: 83 user-facing screens (77 in MVP; 6 are Phase 2) + 47 admin screens.**

## 6. Motion, feedback & states

- Optimistic updates for chat, status changes, "still available".
- Every list has a skeleton, an empty state with a next action, and an error state with retry.
- Offline banner on mobile; queued actions show a small "will send when online" tag.
- Toasts for success; inline errors on forms (field-level, plain language).

## 7. Before coding the UI

In milestone M0 we design the key pages **directly in the real website with sample data** (home search, results, truck detail, carrier profile, login, onboarding, dashboards, post truck, post load, quotes, enquiry chat, booking timeline, bulk routes). You approve the look and feel on the same pages that will go live, so no prototype work is thrown away.
