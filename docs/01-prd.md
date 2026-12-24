# 01 — Product Requirements Document (PRD)

**Product:** Transport Exchange (working name, final brand to be decided)
**Version:** 0.1 draft · 24 Dec 2026 · **Status:** waiting for founder approval

---

## 1. Vision

> **An online exchange where anyone in India can find the right truck for their goods, and every truck can find its next load.**

Today, Indian road freight runs on phone calls, WhatsApp groups, paper bilty books and personal contacts in transport nagars. A goods owner in Rajkot who needs a truck to Dehradun calls 5–10 people, gets 5–10 different prices, and still does not know if the truck will arrive. A driver who unloads in Delhi waits 2–4 days for a return load, or drives back empty.

We fix this with one platform (app + website) that:

1. Lets **customers** search trucks by route and date, see indicative prices, and contact verified transporters.
2. Lets **transport agencies** publish their trucks, regular routes and rates once, and receive enquiries from all over India.
3. Lets **independent drivers** post their empty truck ("Delhi → Rajkot, 26 Dec, ₹25,000") and get return loads.
4. **Matches smartly**: a truck going Rajkot → Delhi can also serve Rajkot → Jaipur (on the way) or Rajkot → Dehradun (a short extension), if the transporter allows it.

## 2. Problems we solve

| For | Problem today | Our answer |
|---|---|---|
| Customer | Doesn't know who runs trucks on their route | Search by route, date, vehicle type |
| Customer | No idea of a fair price | Indicative price + compare quotes |
| Customer | Fear of fraud and unreliable trucks | Verified badges, reviews from real bookings, safety rules |
| Agency | Gets business only from known contacts | Public profile + routes visible to all of India |
| Agency | Paper bilty books, WhatsApp chaos | Digital LR (bilty), bookings, driver status, POD |
| Driver | Empty return trips (lost money) | Post empty truck in under 60 seconds, get matching load alerts |
| Driver | Dependent on brokers for loads | Direct contact with customers |

## 3. Locked decisions (from founder, 24 Dec 2026)

| Topic | Decision |
|---|---|
| Money | **Free service at launch.** Paid plans are designed now but switched off. |
| Area | **All India** from day one. |
| Account types | **Customer**, **Transport Agency** (manages its own trucks, drivers, routes, rates), **Independent Driver** (not linked to any agency). No separate "Truck Owner" role: an agency covers it. Plus **Admin** and **Super Admin**. |
| Platforms | **Website first** (Next.js, mobile-friendly, installable). **Mobile app** (React Native / Expo) with the same features follows in **Phase 1.5**. *(Updated 24 Dec 2026.)* |
| Verification | **Later (Phase 1.5).** MVP has no document uploads or GST/DL/RC checks; trust comes from phone OTP, reports, safety tips, limits and admin suspension. *(Updated 24 Dec 2026.)* |
| Language | English in the first release (all text stored in translation files; Hindi/Gujarati can be added without code changes). |
| Load types | **FTL** in MVP → **PTL** (shared capacity) Phase 2 → **Parcel** Phase 3 or via partner. |
| Starting network | None, we start from zero. Growth features are part of the MVP. |
| Builders | Founder + Claude, milestone by milestone. |

## 4. Goals and success metrics

**North-star metric:** *Successful connections per week*, meaning enquiries that receive a reply or quote within 24 hours.

| Metric | Definition | Target after 6 months (to be revised) |
|---|---|---|
| Active truck listings | Truck posts + regular routes live today | 5,000+ |
| Active load posts | Open customer requirements | 1,500+ |
| Search → contact rate | Searches that end in a call, WhatsApp or enquiry | ≥ 15% |
| Enquiry response rate | Enquiries answered within 24 h | ≥ 70% |
| Median first response time | Carrier response to enquiry | ≤ 60 min |
| Listing freshness | Truck posts confirmed in the last 48 h | ≥ 80% |
| Bookings recorded | Bookings created on the platform | Growing week on week |
| Fraud reports | Reports per 1,000 contacts | Falling over time |
| Retention | Agencies active in week 4 after signup | ≥ 40% |

## 5. Non-goals for the MVP

- No online freight payment, escrow or commission (Phase 3).
- No parcel/courier operations (Phase 3 or partner).
- No live GPS tracking (Phase 2, from the driver app).
- No e-way bill generation (we only record the number in MVP).
- No mobile app yet: the website works on phones; the app comes in Phase 1.5.
- No document uploads or GST/DL/RC verification yet (Phase 1.5).
- No household shifting / packers-and-movers. That is a different market.
- No intra-city mini-truck dispatch (Porter-style). We focus on inter-city freight.

## 6. Assumptions we challenged

| Assumption in the brief | Reality | Decision |
|---|---|---|
| "Show contact info for all trucks" | Public numbers get scraped by spammers and scammers | Contacts shown only to logged-in, OTP-verified users, with daily limits; every reveal is logged. Masked calling in Phase 2. |
| "Six roles with separate modules" | Agency and truck owner differ in size, not kind | One **Organization** model with type (Customer / Agency / Independent Driver). An independent driver is an organisation of one. |
| "Agencies own their trucks" | Many agencies are brokers using *attached* (market) trucks | Vehicles have `ownership = OWNED or ATTACHED`. |
| "Estimated freight rate for every search" | No price data on day one | Transparent formula (distance × per-km rate for vehicle type × diesel factor), clearly labelled **Indicative**. Only a quote is a confirmed price. |
| "PTL + parcel in the same release" | Different operations (consolidation, actual weight, hubs) | FTL first, PTL Phase 2, parcel Phase 3. |
| "Route matching = city to city" | Real matching needs road geometry | Store each route's road path once; match with PostGIS (see 08). |
| "Launch All India" | A marketplace needs density on specific routes | Open All India, but **marketing and assisted onboarding focus on ~10 top corridors first** (e.g. Gujarat ↔ Delhi NCR, Gujarat ↔ Mumbai, Mumbai ↔ Bangalore, Delhi ↔ Kolkata). |
| "English only" | Most drivers prefer Hindi | Keep English for MVP, but plan **Hindi as the first Phase 2 item**. All text is already externalised. |

## 7. Users

| Type | Who | Main goal |
|---|---|---|
| **Customer** | Traders, manufacturers, factories, distributors, occasional senders | Find a reliable truck at a fair price |
| **Transport Agency** | Transport companies, fleet owners, brokers with attached trucks | Get more loads, fill trucks, run operations digitally |
| ↳ Agency Owner / Manager / Staff | People inside the agency | Manage fleet, listings, enquiries, bookings |
| ↳ Agency Driver | Driver employed or attached to an agency | See assigned trips, update status, upload POD |
| **Independent Driver** | Owner-driver with own truck, not linked to any agency | Find loads, especially return loads |
| **Admin** | Platform operations staff | Verify, moderate, support |
| **Super Admin** | Founders / senior ops | Everything + settings, staff, plans |

Detailed personas and journeys: see [03-user-journeys.md](03-user-journeys.md).

---

## 8. Complete feature list

Phase key: **MVP** = first public release (website) · **1.5** = right after MVP (document verification + mobile app) · **P2** = Phase 2 · **P3** = Phase 3. MVP features ship on the **website**; the mobile app brings the same features in Phase 1.5 (admin is web only).

### 8.1 Accounts & onboarding (ACC)

| ID | Feature | Details | Phase |
|---|---|---|---|
| ACC-01 | Mobile OTP sign-up / login | Indian numbers (+91) only; 6-digit OTP; no passwords for users | MVP |
| ACC-02 | Choose account type | "I want to send goods" / "I run a transport agency" / "I am a driver with my own truck" | MVP |
| ACC-03 | Fast onboarding | Name + city (+ business name for agency, + vehicle number for driver). Usable in under 2 minutes; rest later | MVP |
| ACC-04 | Profile completeness meter | Shows what is missing and why it matters (more trust, better ranking) | MVP |
| ACC-05 | Agency team | Invite people by phone: Owner, Manager, Staff, Driver roles | MVP |
| ACC-06 | Multi-organisation membership | One phone number can belong to more than one organisation, with an org switcher | MVP (model), P2 (UI polish) |
| ACC-07 | Driver ↔ agency link | Independent driver accepts an agency invite and becomes its driver; or converts to an agency | P2 |
| ACC-08 | Sessions & devices | See logged-in devices; log out everywhere | MVP |
| ACC-09 | Privacy controls | Consent at signup; download my data; delete my account | MVP |
| ACC-10 | Language preference | English now; Hindi, Gujarati and others later | P2 |

### 8.2 Customer (CUS)

| ID | Feature | Details | Phase |
|---|---|---|---|
| CUS-01 | Search trucks | Pickup, destination, date, vehicle type, weight, load type | MVP |
| CUS-02 | Smart result groups | Direct · Passing your route · Can extend to your destination · Regular agency services · Open-destination trucks | MVP |
| CUS-03 | List + map view | Toggle between cards and map | MVP |
| CUS-04 | Filters & sort | Price, rating, verified only, vehicle type, date, distance | MVP |
| CUS-05 | Listing & carrier profile | Vehicle details, routes, fleet size, badges, reviews, response time | MVP |
| CUS-06 | Indicative price | Shown on results; clearly labelled; confirmed price only via quote | MVP |
| CUS-07 | Call / WhatsApp | Contact reveal for logged-in users, daily quota, logged | MVP |
| CUS-08 | Send enquiry | To one carrier, or up to 5 carriers at once | MVP |
| CUS-09 | Post load requirement | Pickup, drop, goods, weight, vehicle type, date, budget (optional); matched carriers notified | MVP |
| CUS-10 | Compare quotes | Side by side: price, inclusions, transit time, rating, verification | MVP |
| CUS-11 | Accept quote → booking | Creates booking; both parties notified | MVP |
| CUS-12 | Booking status | Timeline updated by carrier/driver | MVP; live GPS P2 |
| CUS-13 | Saved searches & alerts | "Notify me when a truck is available Surat → Delhi" | MVP |
| CUS-14 | History | Enquiries, quotes, bookings; repeat a booking | MVP |
| CUS-15 | Reviews | Rate the carrier after a completed booking | MVP |
| CUS-16 | Report | Report a listing, user or behaviour | MVP |
| CUS-17 | Business profile | Company name, GSTIN (used on LR/invoices) | MVP |
| CUS-18 | Favourite carriers | Save and re-contact trusted carriers | P2 |
| CUS-19 | PTL search & booking | Book only the capacity needed | P2 |
| CUS-20 | Parcel booking | Via courier partner | P3 |

### 8.3 Transport Agency (AGY)

| ID | Feature | Details | Phase |
|---|---|---|---|
| AGY-01 | Agency profile | Name, address, base city, service states, years in business, about, logo, office photos | MVP |
| AGY-02 | Business verification | GSTIN, PAN, Transporter ID typed into the profile in MVP; document check and badge in Phase 1.5 (manual first, then automatic) | MVP (capture) · 1.5 (verify) |
| AGY-03 | Public profile page | Shareable link + SEO page (fleet, routes, reviews, badges) | MVP |
| AGY-04 | Fleet: vehicles | Add owned or attached vehicles with type, dimensions, capacity (MVP); RC, insurance, permit, fitness, PUC uploads (1.5) | MVP · 1.5 |
| AGY-05 | Fleet: drivers | Add drivers (with or without the app), DL details, link driver ↔ vehicle | MVP |
| AGY-06 | Truck availability posts | One-off "truck available" listings | MVP |
| AGY-07 | Regular routes | Origin → via cities → destination; daily / weekly days / on demand; transit days; vehicle types | MVP |
| AGY-08 | Bulk publish | Publish many routes in one go: one origin → many destinations form, plus CSV upload | MVP |
| AGY-09 | Rate cards | Per lane × vehicle type; per trip / per km / per tonne; minimum charge; loading/unloading; toll & GST flags; validity | MVP (per-kg & parcel rates P2) |
| AGY-10 | Find loads | Search open customer load posts | MVP |
| AGY-11 | Enquiry inbox | Reply, chat, send structured quotes | MVP |
| AGY-12 | Bookings | Assign vehicle & driver, update status, generate LR, collect POD | MVP |
| AGY-13 | Direct booking entry | Record a booking agreed offline (customer may not be on platform), so the agency can run its daily work here | MVP |
| AGY-14 | Vehicle availability | Status per vehicle (available / on trip / maintenance) | MVP; calendar view P2 |
| AGY-15 | Dashboard | Live listings, new enquiries, response rate, bookings, profile views | MVP |
| AGY-16 | Document expiry reminders | RC, insurance, permit, fitness, PUC, driver DL | 1.5 |
| AGY-17 | Reports | Bookings by lane, by vehicle, freight recorded; CSV export | MVP basic, P2 advanced |
| AGY-18 | GST invoices to customers | Generate invoices from bookings | P2 |
| AGY-19 | Branches | Multiple offices under one agency | P2 |
| AGY-20 | Customer book (CRM) | Repeat customers, credit terms, outstanding | P2 |
| AGY-21 | Subscription management | Plans, credits, featured listings | P2 (when monetisation starts) |
| AGY-22 | PTL capacity publishing | Total / booked / available kg & volume | P2 |

### 8.4 Independent Driver (DRV)

| ID | Feature | Details | Phase |
|---|---|---|---|
| DRV-01 | Register as independent driver | Owner-driver account (organisation of one) | MVP |
| DRV-02 | Driver profile | Photo, experience, languages, home city | MVP |
| DRV-03 | Driving licence | Number and validity (MVP); photo upload and verification (1.5) | MVP · 1.5 |
| DRV-04 | Vehicle | Registration number (incl. BH series), type, capacity (MVP); RC & insurance upload (1.5) | MVP · 1.5 |
| DRV-05 | Post available truck | Current city, destination (or "any destination" / preferred states), date range, capacity, expected rate. **Under 60 seconds**; reuse last post | MVP |
| DRV-06 | Quick return-load post | After a delivery: one tap "I'm empty at Delhi, going back to Rajkot" | MVP |
| DRV-07 | Find loads | Loads near me / on my way home | MVP |
| DRV-08 | Load alerts | Push (MVP), WhatsApp (MVP late milestone) | MVP |
| DRV-09 | Enquiries, quotes, bookings | Same tools as agency, simplified | MVP |
| DRV-10 | Current location | Choose city or use GPS once | MVP |
| DRV-11 | Upcoming journeys | Several future availability posts | MVP |

### 8.5 Agency driver (in the app) (ADR)

| ID | Feature | Details | Phase |
|---|---|---|---|
| ADR-01 | Join via invite | Driver logs in with the phone number the agency added | MVP |
| ADR-02 | My trips | Only trips assigned to them | MVP |
| ADR-03 | Status updates | Reached pickup → Loaded → In transit → Reached → Delivered (big buttons) | MVP |
| ADR-04 | Photos | LR photo, POD photo, loading photos | MVP |
| ADR-05 | No smartphone? | Agency staff update status on the driver's behalf | MVP |
| ADR-06 | Live location during trip | Background GPS while a trip is active | P2 |

### 8.6 Listings (LST)

| ID | Feature | Details | Phase |
|---|---|---|---|
| LST-01 | Truck post lifecycle | Draft → Active → Booked / Expired / Cancelled; auto-expire after the availability window | MVP |
| LST-02 | Freshness check | "Is your truck still available?" one-tap confirm by push/WhatsApp; stale posts ranked lower then expired | MVP |
| LST-03 | Load post lifecycle | Open → Quotes received → Booked / Closed / Expired | MVP |
| LST-04 | Route lifecycle | Active / Paused / Archived | MVP |
| LST-05 | Duplicate protection | Same vehicle can't have two overlapping active posts | MVP |
| LST-06 | Share listing | WhatsApp share with preview image and deep link | MVP |
| LST-07 | Moderation | Auto-flag + admin review queue | MVP |

### 8.7 Smart matching & search (MAT). Details in [08-matching-engine.md](08-matching-engine.md)

| ID | Feature | Phase |
|---|---|---|
| MAT-01 | Direct match (origin and destination within radius) | MVP |
| MAT-02 | En-route match (truck's road path passes near pickup and drop, correct direction) | MVP |
| MAT-03 | Extension match (drop is beyond truck's destination, within carrier's allowed extra km) | MVP |
| MAT-04 | Open-destination trucks ("empty at Delhi, will go anywhere") | MVP |
| MAT-05 | Regular routes as scheduled availability | MVP |
| MAT-06 | Ranking with admin-configurable weights | MVP |
| MAT-07 | Reverse matching: new truck → notify matching load posters and alert subscribers; new load → notify matching carriers | MVP |
| MAT-08 | Alert throttling & daily digest | MVP |
| MAT-09 | Capacity-aware PTL matching | P2 |
| MAT-10 | Learning-to-rank from outcomes | P3 |

### 8.8 Freight rates & pricing (PRC)

| ID | Feature | Phase |
|---|---|---|
| PRC-01 | Platform indicative estimate (distance × per-km rate by vehicle type × diesel factor × return-trip factor, min charge) | MVP |
| PRC-02 | Agency rate cards shown as "Agency rate · indicative" | MVP |
| PRC-03 | Confirmed quotations: amount, inclusions (loading, unloading, toll, GST), advance %, validity, transit days | MVP |
| PRC-04 | Compare rates for a lane | MVP |
| PRC-05 | Rate card bulk import / export (CSV) | MVP |
| PRC-06 | Per-kg, per-volume and parcel rates | P2 |
| PRC-07 | Lane price insights from real quotes (median, range, trend) | P3 |
| PRC-08 | Toll estimates on route | P3 |

### 8.9 Enquiries, chat, quotes (ENQ)

| ID | Feature | Phase |
|---|---|---|
| ENQ-01 | Enquiry from listing, route, profile or load post | MVP |
| ENQ-02 | Multi-carrier enquiry (max 5 at once) | MVP |
| ENQ-03 | Real-time chat per enquiry (text, photo, document, location) | MVP |
| ENQ-04 | Structured quote message (accept / reject buttons) | MVP |
| ENQ-05 | Response-time tracking & reminders to carrier | MVP |
| ENQ-06 | Auto-expire unanswered enquiries (72 h, configurable) | MVP |
| ENQ-07 | Masked calling via virtual numbers | P2 |

### 8.10 Bookings & transport documents (BKG)

| ID | Feature | Phase |
|---|---|---|
| BKG-01 | Booking from accepted quote | MVP |
| BKG-02 | Direct booking entry by carrier (offline deals) | MVP |
| BKG-03 | Assign vehicle and driver | MVP |
| BKG-04 | Status timeline with timestamps | MVP |
| BKG-05 | Digital LR / bilty PDF: agency's own number series; Paid / To-Pay / To-Be-Billed | MVP |
| BKG-06 | POD upload + customer confirmation | MVP |
| BKG-07 | E-way bill number capture + expiry reminder | MVP · validation via API P2 · generation P3 |
| BKG-08 | Cancellation with reason; no-show tracking affects ranking | MVP |
| BKG-09 | Payment record (advance / balance paid, declared by parties; money moves off-platform) | MVP |
| BKG-10 | Disputes | MVP |
| BKG-11 | Live tracking: driver app GPS (P2), FASTag / SIM tracking via ULIP (P3) | P2/P3 |
| BKG-12 | Online payments, escrow-style holding, commission | P3 |

### 8.11 Part load & parcel (PTL)

| ID | Feature | Phase |
|---|---|---|
| PTL-01 | Publish shared capacity (total / booked / available kg and cft) | P2 |
| PTL-02 | Capacity hold (15 min) → confirm; no overbooking (atomic DB update) | P2 |
| PTL-03 | Weight-based and volume-based pricing; chargeable weight = max(actual, volumetric) | P2 |
| PTL-04 | Multi-customer manifest per trip; one LR per consignment | P2 |
| PTL-05 | Pickup & delivery sequence planning | P2 |
| PTL-06 | Parcel booking via courier partner integration | P3 |

### 8.12 Trust & safety (TRS)

| ID | Feature | Phase |
|---|---|---|
| TRS-01 | Badges: Phone verified (MVP) · GST / DL / RC verified (1.5) · Office visited (P2) | MVP · 1.5 |
| TRS-02 | Internal trust score (verification, reviews, response, cancellations, reports) | MVP |
| TRS-03 | Report listing / user / message / review | MVP |
| TRS-04 | Auto-flag rules: "advance/token" wording, UPI IDs or phone numbers in descriptions, posting bursts, same RC/GST/phone/device on many accounts | MVP |
| TRS-05 | In-context safety tips ("Never pay advance before the truck reaches pickup") | MVP |
| TRS-06 | Suspend / ban / blocklist; appeal process | MVP |
| TRS-07 | Reviews only from completed bookings; moderation; reply to review | MVP |
| TRS-08 | Block a user (personal) | MVP |
| TRS-09 | Contact-reveal & enquiry limits for new / unverified accounts | MVP |

### 8.13 Notifications (NTF)

| ID | Feature | Phase |
|---|---|---|
| NTF-01 | In-app notification centre | MVP |
| NTF-02 | Push notifications (FCM) | MVP |
| NTF-03 | SMS for OTP and critical events (DLT-registered templates) | MVP |
| NTF-04 | WhatsApp utility messages: new enquiry, new quote, booking update, match alert, "still available?" | MVP (milestone 7) |
| NTF-05 | Email (optional): booking documents, account | MVP |
| NTF-06 | Preferences per category & channel; quiet hours | MVP |

### 8.14 Growth (GRW)

| ID | Feature | Phase |
|---|---|---|
| GRW-01 | SEO pages per lane ("Rajkot to Delhi truck booking") and per city ("Transporters in Rajkot") with live listings | MVP |
| GRW-02 | WhatsApp share of listings, routes and profiles with preview images | MVP |
| GRW-03 | Referral codes ("Invite 3 drivers") | MVP |
| GRW-04 | Assisted onboarding: our team posts on behalf of an agency (with consent) and imports their fleet/routes from Excel | MVP |
| GRW-05 | Shareable "Our routes" poster image for agencies | P2 |
| GRW-06 | WhatsApp bot: post a truck or load by chatting | P2 |
| GRW-07 | Hindi, Gujarati, then more languages | P2 |
| GRW-08 | Voice input for posting | P3 |

### 8.15 Admin (ADM). Full detail in [11-admin-panel.md](11-admin-panel.md)

KPIs dashboard · users & organisations · verification queue (1.5) · vehicles & documents (documents 1.5) · listings moderation · enquiries & bookings · reports, fraud & blocklist · disputes · reviews moderation · CMS & SEO pages · master data (places, vehicle types, goods, pricing parameters, diesel prices) · notification templates & broadcasts · assisted onboarding & bulk import · plans (dormant) · settings & feature flags · staff & roles · audit logs. **All MVP** except finance/plans (P2).

### 8.16 Monetisation (MON), built but switched off

| ID | Feature | Phase |
|---|---|---|
| MON-01 | Plan & entitlement engine (every org is on "FREE" plan in MVP; limits read from plan) | MVP (engine), P2 (paid plans) |
| MON-02 | Agency monthly / premium subscriptions (Razorpay Subscriptions) | P2 |
| MON-03 | Lead credits (unlock contact / enquiry) | P2 |
| MON-04 | Featured listings & featured profiles | P2 |
| MON-05 | Booking commission (requires online payments) | P3 |
| MON-06 | Enterprise plans (multi-branch, API access, dedicated support) | P3 |

### 8.17 Compliance (CMP)

| ID | Feature | Phase |
|---|---|---|
| CMP-01 | Privacy notice + consent log at signup (DPDP Act 2023) | MVP |
| CMP-02 | Terms of use as intermediary; grievance officer page (IT Rules 2021) | MVP |
| CMP-03 | Data rights: access, correction, erasure | MVP |
| CMP-04 | Audit logs | MVP |
| CMP-05 | E-way bill: capture (MVP) → validate (P2) → generate / update Part-B (P3) | MVP/P2/P3 |
| CMP-06 | GST invoices for our own subscriptions | P2 |

---

## 9. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | API p95 < 300 ms; search p95 < 500 ms; web LCP < 2.5 s on mid-range Android over 4G; app cold start < 3 s |
| Availability | 99.9% monthly; RPO ≤ 5 min; RTO ≤ 1 h |
| Design capacity (not a forecast) | 1 lakh organisations, 10 lakh users, 50,000 active listings, 100 searches/s peak, without re-architecture |
| Devices | Android 7+ phones with 2 GB RAM; weak 3G/4G; app works with poor network (drafts saved, retries) |
| Data usage | Images compressed before upload; list screens < 200 KB per page |
| Accessibility | WCAG 2.1 AA on web; touch targets ≥ 48 dp on mobile |
| Localisation | All UI text externalised; INR in lakh/crore format (₹1,25,000); IST dates |
| Security | OWASP ASVS Level 2; see [14-security-scalability.md](14-security-scalability.md) |
| Privacy | DPDP Act 2023 + DPDP Rules 2025; data stored in India (AWS Mumbai) |
| Observability | Error tracking, structured logs, metrics, uptime alerts from day one |

## 10. Features missing from the original brief (now added)

1. **Brokers / attached vehicles**: agency can list trucks it doesn't own.
2. **Agency-linked driver app view**: drivers update trip status and upload POD.
3. **Digital LR (bilty) and POD**: the daily paperwork of every agency.
4. **Direct booking entry**: agency records offline deals, so the platform becomes their daily tool.
5. **Listing freshness system**: stale "truck available" posts kill trust on load boards.
6. **Document expiry reminders**: RC, insurance, permit, fitness, PUC, DL.
7. **Vehicle catalogue**: Indian truck types (Tata Ace → 32 ft MXL → trailers), body types, axles.
8. **Pincode-level location master** for All India.
9. **Contact protection & quotas**, plus masked calling in Phase 2.
10. **Fraud rules** for common Indian load-board scams.
11. **Cancellation / no-show tracking**.
12. **Saved routes & alerts**, return-load alerts.
13. **SEO lane pages and WhatsApp sharing**, our main free growth engines.
14. **Assisted onboarding tools** for our field / tele-sales team.
15. **Consent, data rights, grievance officer**: legal requirements in India.
16. **E-way bill capture and reminders** in MVP; full integration later.

## 11. Business risks & mitigations

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| 1 | **Empty marketplace** (free, All India, zero network) | Fatal | Open everywhere, but seed ~10 corridors; assisted onboarding in transport nagars; SEO lane pages for demand; WhatsApp share loops; agencies get free tools (LR, bookings) even with no leads yet |
| 2 | **Stale listings** | Users stop trusting results | Freshness pings, auto-expiry, rank by last activity |
| 3 | **Fraud** (fake loads, advance scams, fake trucks) | Reputation damage | Verification badges, fraud rules, reports, safety tips, limits on new accounts |
| 4 | **Running costs with zero revenue** (SMS, maps, WhatsApp, verification APIs) | Cash burn | Cache road routes; verification API only on request; WhatsApp only for opted-in high-value events; monetisation engine ready to switch on |
| 5 | **Disintermediation** | Hard to monetise later | Keep value on-platform: reputation and reviews only from on-platform bookings, LR/POD/history tools, alerts |
| 6 | **Low digital literacy** | Slow supply growth | Very simple flows, icons, big buttons, assisted onboarding, Hindi early in P2, WhatsApp bot P2 |
| 7 | **Competition** (established truck-load apps and online freight brokers) | Hard to stand out | Differentiate with smart en-route matching, agency operating tools, trust & verification, regular-route discovery |
| 8 | **Liability for lost/damaged goods** | Legal exposure | Platform is an intermediary; clear terms; dispute mediation only; insurance partner in P3 |
| 9 | **Regulatory** (DLT for SMS, DPDP, IT Rules, CERT-In, map boundaries) | Launch delays, penalties | Register early; compliance checklist in 14; lawyer review of terms/privacy before launch |
| 10 | **Small team** (founder + Claude) | Speed, bus factor | Managed cloud services, strong docs, automated tests, modular code |

## 12. Open questions for the founder

1. **Brand name and domain**: needed before SEO pages, app store listing and DLT registration.
2. **Business entity**: DLT SMS registration, WhatsApp Business verification, Google Play organisation account and Razorpay all need a registered business (with PAN/GST).
3. **Operations team**: who verifies documents, handles reports and calls agencies (Hindi phone support)?
4. **Seed corridors**: which ~10 corridors do we push first?
5. **Monthly budget for paid APIs**: SMS, maps, verification, WhatsApp, hosting.

## 13. Glossary

| Term | Meaning |
|---|---|
| **FTL** | Full Truck Load: one customer books the whole truck |
| **PTL / LTL** | Part / Less than Truck Load: several customers share a truck |
| **LR / Bilty** | Lorry Receipt: consignment note issued by the transporter |
| **POD** | Proof of Delivery: signed LR/photo at delivery |
| **Paid / To-Pay / TBB** | LR payment basis: paid at booking / paid by receiver at delivery / to be billed later |
| **E-way bill** | GST document required to move goods above the value threshold (₹50,000 for inter-state) |
| **Transport nagar** | Transport market area in a city where agencies have offices |
| **Attached vehicle** | Truck owned by someone else but operated through an agency |
| **Backhaul / return load** | Load for the trip back after a delivery |
| **Lane** | Origin–destination pair, e.g. Rajkot → Delhi |
| **RC** | Vehicle Registration Certificate |
| **DL** | Driving Licence |
| **ULIP** | Unified Logistics Interface Platform: government APIs (VAHAN, SARATHI, FASTag, e-way bill) for registered logistics companies |
| **DLT** | TRAI's Distributed Ledger registration required for commercial SMS in India |
| **Indicative price** | Estimate for comparison only, not binding |
| **Quote** | Confirmed price from a carrier with inclusions and validity |
| **Carrier** | In this document: an Agency or Independent Driver (anyone who provides a truck) |
