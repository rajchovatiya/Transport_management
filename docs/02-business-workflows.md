# 02 — Business Workflows

How work moves through the platform. Diagrams use Mermaid (they render in GitHub and in VS Code with a Mermaid preview extension).

**Important rule for the MVP:** the platform **connects and records**. It does **not** move freight money. Payments happen between customer and carrier (cash, UPI, bank). We record what they agreed and what they declare as paid.

---

## W1. Sign-up and onboarding

```mermaid
flowchart TD
  A[Open app / website] --> B[Enter mobile number]
  B --> C[Receive 6-digit OTP by SMS]
  C --> D{OTP correct?}
  D -- no, max 3 tries --> C
  D -- yes --> E{Existing user?}
  E -- yes --> Z[Go to dashboard]
  E -- no --> F[Accept privacy notice & terms<br/>consent stored]
  F --> G{What describes you?}
  G -- I want to send goods --> H[Customer: name, city,<br/>optional company + GSTIN]
  G -- I run a transport agency --> I[Agency: business name, base city,<br/>contact person]
  G -- I am a driver with my own truck --> J[Independent driver: name, home city,<br/>vehicle number + type]
  H --> K[Customer home: Search trucks / Post load]
  I --> L[Agency home: checklist<br/>add vehicles, publish routes, verify GST]
  J --> M[Driver home: Post my truck / Find loads]
```

Rules:
- Only +91 numbers. OTP valid 5 minutes, 3 attempts, resend after 30 s, max 5 OTPs per number per hour.
- Profile can be completed later; a **completeness meter** nudges users (more trust, better ranking).
- If a phone number was **invited** by an agency, onboarding skips the type question and joins that agency.

## W2. Agency team & driver linking

```mermaid
sequenceDiagram
  actor Owner as Agency owner
  participant API as Platform
  actor D as Driver (phone)
  Owner->>API: Add driver (name, phone, DL, vehicle)
  API-->>Owner: Driver saved (works without app)
  Owner->>API: Invite driver to app (optional)
  API->>D: SMS/WhatsApp invite link
  D->>API: Login with OTP using same number
  API-->>D: Joined agency as DRIVER, sees only assigned trips
```

- Drivers **without smartphones** still exist as records. Staff update trip status for them.
- Roles inside an agency: **Owner** (everything, incl. delete agency), **Manager** (everything except ownership & team removal of owner), **Staff** (listings, enquiries, bookings), **Driver** (own trips only).

## W3. Independent driver posts an empty truck (brief's key example)

Ravi delivered Rajkot → Delhi. Now his truck is empty in Delhi.

```mermaid
sequenceDiagram
  actor R as Ravi (driver app)
  participant API as API
  participant Geo as Lane geometry service
  participant Q as Job queue
  participant M as Matching engine
  actor C as Customers
  R->>API: Post truck: Delhi → Rajkot, 20 ft, empty, from 26 Dec, ₹25,000
  API->>API: Validate (vehicle active, no overlapping post, fraud rules)
  API->>Geo: Get road path Delhi → Rajkot (cache hit or compute once)
  API-->>R: Live! Share on WhatsApp?
  API->>Q: event truck_post.created
  Q->>M: Reverse match
  M->>M: Find open load posts + saved alerts that fit<br/>(direct / en-route / extension)
  M->>C: Push / WhatsApp: "Truck available Delhi → Rajkot, 26 Dec"
  C->>API: Search Delhi → Rajkot also shows Ravi's truck
```

Post form (designed for < 60 seconds):
1. **Where is the truck now?** Pre-filled from last delivery or GPS.
2. **Where do you want to go?** City, *or* "Any destination", *or* preferred states.
3. **When?** Date range (default: today + 2 days).
4. **Rate** (optional) and **"Can go up to __ km extra"** (default 50 km).
5. Vehicle is pre-selected (one-vehicle drivers).

## W4. Customer search → contact

Arjun needs to move 2,000 kg of industrial material from Rajkot to Dehradun.

```mermaid
sequenceDiagram
  actor A as Arjun (customer)
  participant API as API
  participant M as Matching engine
  actor T as Transporter
  A->>API: Search Rajkot → Dehradun, 28 Dec, open truck, 2,000 kg, FTL
  API->>M: Find matches
  M-->>API: Direct (2) · En-route (0) · Can extend (5: Rajkot→Delhi trucks) · Regular services (3)
  API-->>A: Results with indicative price, badges, rating, response time
  A->>API: Tap "Call" on a verified agency
  API->>API: Check daily reveal quota, log reveal
  API-->>A: Phone number + safety tip
  A->>T: Phone call (off-platform)
  Note over A,API: OR
  A->>API: Send enquiry to 3 transporters at once
  API->>T: Push + in-app (+ WhatsApp) "New enquiry"
  T->>API: Reply / send quote
  API-->>A: Quote received
```

## W5. Customer posts a load → quotes → booking

```mermaid
sequenceDiagram
  actor C as Customer
  participant API as API
  participant M as Matching
  actor T1 as Carrier 1
  actor T2 as Carrier 2
  C->>API: Post load (Surat → Kolkata, textile, 9 t, 32 ft closed, 2 Jan, budget optional)
  API->>M: Find matching trucks & routes
  M->>T1: Alert: matching load
  M->>T2: Alert: matching load
  T1->>API: Enquiry + quote ₹78,000 (loading incl., GST extra, valid 24 h)
  T2->>API: Enquiry + quote ₹74,500 (all inclusive)
  C->>API: Compare quotes → accept T2
  API->>API: Create booking, mark load post BOOKED,<br/>politely close other enquiries
  API-->>T2: Booking confirmed
  API-->>T1: "Customer chose another transporter"
```

## W6. Agency regular routes & bulk publish

```mermaid
flowchart LR
  A[Agency: Publish routes] --> B[Choose origin: Rajkot]
  B --> C[Add many destinations:<br/>Delhi, Mumbai, Surat, Dehradun, ...]
  C --> D[For each: via cities, schedule<br/>daily / Mon-Thu / on demand,<br/>transit days, vehicle types]
  D --> E[Optional: rate per vehicle type]
  E --> F[Preview & publish all]
  F --> G[Lane geometry computed per route]
  G --> H[Routes appear in search<br/>on every scheduled date]
  A -.-> I["Or: upload CSV / Excel<br/>(template provided)"]
  I --> F
```

- A regular route is **scheduled availability**, not a specific truck. Results show it as "Regular service · departs Mon & Thu".
- Paused routes disappear from search immediately.

## W7. Booking lifecycle

```mermaid
stateDiagram-v2
  [*] --> CONFIRMED: quote accepted / direct entry
  CONFIRMED --> VEHICLE_ASSIGNED: carrier assigns vehicle + driver
  VEHICLE_ASSIGNED --> REACHED_PICKUP
  REACHED_PICKUP --> LOADED: LR generated / photo
  LOADED --> IN_TRANSIT
  IN_TRANSIT --> REACHED_DESTINATION
  REACHED_DESTINATION --> DELIVERED: POD uploaded
  DELIVERED --> COMPLETED: customer confirms or 72 h auto
  CONFIRMED --> CANCELLED
  VEHICLE_ASSIGNED --> CANCELLED
  REACHED_PICKUP --> CANCELLED
  IN_TRANSIT --> DISPUTED
  DELIVERED --> DISPUTED
  DISPUTED --> COMPLETED: resolved
  DISPUTED --> CANCELLED: resolved
  COMPLETED --> [*]
  CANCELLED --> [*]
```

- Each change creates a **BookingEvent** (who, when, where, note) shown as a timeline to both sides.
- **LR (bilty)** is generated from booking data using the agency's own number series, with payment basis Paid / To-Pay / To-Be-Billed.
- **E-way bill**: carrier or customer enters the number; system reminds before it expires.
- **Reviews** unlock at COMPLETED.

## W8. Verification

```mermaid
flowchart TD
  U[User submits GSTIN / DL / RC<br/>+ document photo] --> A{Automatic provider<br/>enabled?}
  A -- yes --> B[Call verification API<br/>GSTN / SARATHI / VAHAN via provider]
  B --> C{Match? name, validity, status}
  C -- clear match --> V[VERIFIED → badge shown]
  C -- mismatch / error --> Q[Manual review queue]
  A -- no --> Q
  Q --> R{Admin decision}
  R -- approve --> V
  R -- reject + reason --> X[REJECTED → user notified, can resubmit]
  V --> E[Expiry date stored → reminders 30/7/1 days before]
  E --> F[On expiry → badge removed, status EXPIRED]
```

- Verification is **optional but rewarded**: badges, higher ranking, higher contact/enquiry limits.
- Cost control: paid API checks run only when a user requests a badge, and once per document.
- **Never collect Aadhaar numbers.** If identity is needed later, use DigiLocker.

## W9. Listing lifecycle & freshness

```mermaid
stateDiagram-v2
  [*] --> ACTIVE: published
  ACTIVE --> ACTIVE: owner confirms "still available" (lastConfirmedAt updated)
  ACTIVE --> PAUSED: owner pauses
  PAUSED --> ACTIVE
  ACTIVE --> BOOKED: booking made / owner marks booked
  ACTIVE --> EXPIRED: availableTo passed (+12 h grace)<br/>or not confirmed for 72 h
  ACTIVE --> REMOVED: moderation
  ACTIVE --> CANCELLED: owner deletes
  EXPIRED --> ACTIVE: "Repost" (one tap, new dates)
```

- Every 24 h an active truck post without activity gets a **"Still available?"** push/WhatsApp with Yes / No buttons.
- Ranking prefers recently confirmed posts.

## W10. Trust & safety

```mermaid
flowchart TD
  S1[User report] --> T[Triage queue<br/>priority by reason & reporter trust]
  S2[Auto-flag rule<br/>advance/token wording, UPI in text,<br/>duplicate RC/GST, posting burst] --> T
  T --> R{Admin review}
  R -- no issue --> D[Dismiss, note added]
  R -- minor --> W[Warn user, edit/remove listing]
  R -- serious --> SU[Suspend account<br/>listings hidden]
  R -- fraud confirmed --> B[Ban + blocklist<br/>phone / GST / RC / device]
  SU --> AP{Appeal?}
  AP -- accepted --> RE[Restore]
  AP -- rejected --> B
```

## W11. Disputes (mediation only)

1. Either party opens a dispute on a booking: category (no-show, delay, damage, shortage, payment, behaviour), description, evidence (photos, LR, POD, chat is attached automatically).
2. Other party is notified and can respond within 72 h.
3. Admin mediates. The platform **does not pay compensation**; it records the outcome and can act on accounts.
4. Outcome affects trust score; repeated proven issues lead to suspension.

## W12. Cancellations & no-shows

| Situation | Effect |
|---|---|
| Cancel before vehicle assigned | Free; reason recorded |
| Cancel after vehicle assigned | Counted in cancellation rate (shown on profile as % over last 90 days) |
| Carrier no-show (customer reports + no status updates) | No-show count; ranking penalty; 3 in 90 days → review |
| Customer no-show (load not ready) | Recorded on customer profile; carriers can see it |

## W13. Enquiry & quote states

```mermaid
stateDiagram-v2
  [*] --> NEW
  NEW --> VIEWED
  VIEWED --> RESPONDED: chat reply
  NEW --> RESPONDED
  RESPONDED --> QUOTED: quote sent
  VIEWED --> QUOTED
  QUOTED --> ACCEPTED: customer accepts quote → booking
  QUOTED --> DECLINED
  NEW --> EXPIRED: no reply in 72 h
  VIEWED --> EXPIRED
  RESPONDED --> DECLINED
  NEW --> CANCELLED: sender withdraws
```

Quote states: `SENT → ACCEPTED | REJECTED | WITHDRAWN | EXPIRED` (expires at `validUntil`). Only one quote per enquiry can be accepted.

## W14. Monetisation switch-on (Phase 2, designed now)

- Every organisation is on the **FREE** plan from day one. The code checks **entitlements** (e.g. `maxActiveTruckPosts`, `dailyContactReveals`, `featuredListing`) from the plan, never hard-coded numbers.
- Switching on paid plans = admin creates plans in the panel + enables the `monetization` feature flag. No code rewrite.
- Lead credits: unlock a contact or reply to a load = 1 credit (configurable). Credits are **non-refundable platform credits** (not a wallet of money).
- Commission (Phase 3) requires online freight payment through Razorpay Route (payouts to carriers), plus a tax review (GST on GTA services, TDS / TCS rules for e-commerce operators). **Get a chartered accountant's opinion before building it.**
