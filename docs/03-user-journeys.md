# 03 — User Journey Maps

Personas are fictional and used to make design decisions concrete.

---

## Personas

| Persona | Type | Profile | Device & habits | Biggest pain |
|---|---|---|---|---|
| **Meena**, 41 | Customer (regular) | Runs a tiles trading firm in Morbi; ships 4–6 full trucks a month to North India | Android + laptop, WhatsApp all day, calls 3 known agencies | Prices change every time; trucks arrive late; no visibility |
| **Arjun**, 34 | Customer (occasional) | Small manufacturer in Rajkot; needs to send 2,000 kg to Dehradun twice a year | Android; searches Google "Rajkot to Dehradun transport" | Doesn't know anyone on that route; afraid of fraud |
| **Vikram**, 52 | Agency owner | 12 own trucks + ~40 attached; office in Rajkot transport nagar; routes to Delhi, Mumbai, Surat, Dehradun | Android; son helps with laptop; paper bilty books; 20 WhatsApp groups | Empty return trips; new customers only via contacts; paperwork |
| **Pooja**, 27 | Agency staff | Handles enquiries and bookings in Vikram's office | Laptop + Android | Tracking which truck is where, answering calls all day |
| **Ravi**, 38 | Independent driver | Owns one 20 ft closed truck; home base Rajkot | Budget Android, Hindi/Gujarati, types slowly, uses voice notes | Waits 2–4 days for return loads; brokers take a cut |
| **Manoj**, 29 | Agency driver | Drives one of Vikram's trucks | Budget Android, Hindi | Constant calls asking "where are you?" |
| **Priya**, 30 | Admin (verification & support) | Platform operations team | Laptop | Needs fast, clear queues; must spot fraud |

---

## J1. Arjun, occasional customer (Rajkot → Dehradun)

| Stage | What he does | Where | Thinking / feeling | Pain risk | What we do |
|---|---|---|---|---|---|
| Discover | Googles "Rajkot to Dehradun truck" | Google → our lane page | "Is this real or another directory?" | Thin, fake-looking pages | SEO lane page with **live** trucks, prices, verified badges, reviews |
| Search | Enters date, 2,000 kg, open truck | Web search page | "Hope there's something" | No direct trucks on rare lanes | Smart groups: "5 trucks Rajkot→Delhi can extend to Dehradun", regular agency services |
| Evaluate | Opens 3 listings | Listing & profile | "Who is trustworthy?" | Can't judge | Badges, rating, response time, years in business, fleet size, real-booking reviews |
| Price | Looks at indicative price | Results card | "Is ₹X fair?" | Price shock later | Clear label "Indicative · final price on quote"; compare quotes |
| Contact | Logs in with OTP, sends enquiry to 3 | Enquiry sheet | "Will they reply?" | Silence | Response-time badge; reminders to carriers; WhatsApp notify |
| Decide | Compares 2 quotes, accepts one | Quote compare | "Got a good deal" | Hidden charges | Quote shows inclusions: loading, unloading, toll, GST |
| Track | Gets status updates | Booking timeline + WhatsApp | "Where is my goods?" | Calls to driver | Status timeline; POD photo at delivery |
| After | Rates transporter | Review screen | "Would use again" | Forgets platform | Saved carrier, repeat booking, alerts for his lanes |

**Moments that matter:** first search result quality, trust signals, fast first reply.

## J2. Meena, regular customer

| Stage | Action | Our support |
|---|---|---|
| Weekly planning | Posts 5 loads for next week in one go | **Duplicate load** & multi-load posting |
| Quotes | Receives 10–20 quotes | Quote comparison table, sort by price / rating / transit |
| Repeat | Prefers 3 trusted agencies | Favourites (P2), "Send to my favourites" |
| Records | Needs history for accounts | Booking history export (CSV), LR & POD downloads |
| Alerts | Wants to know rates on her lanes | Saved lanes; lane price insights (P3) |

## J3. Vikram, agency owner

| Stage | What he does | Thinking / feeling | Pain risk | What we do |
|---|---|---|---|---|
| Hear about us | Our field person visits his office / WhatsApp forward | "Another app, will it bring business?" | Low trust in apps | Free; assisted setup: we import his trucks & routes from his Excel / photos |
| Onboard | OTP login, agency profile | "Too many forms" | Drop-off | Minimal first step; checklist with progress |
| Fleet | Adds 12 trucks (+ attached) | "Takes time" | Tedious | Bulk add via Excel template; RC photo upload; vehicle type picker with pictures |
| Routes | Publishes Rajkot → Delhi, Mumbai, Surat, Dehradun… | "I run these daily" | Repetitive | **Bulk route publisher**: one origin → many destinations, schedules, rates |
| Verify | Uploads GST certificate | "Why do you need this?" | Privacy fear | Explain benefits: badge, ranking, more enquiries |
| Leads | Gets enquiries & load alerts | "Finally new customers" | Spam / fake leads | Leads from OTP-verified users; customer history visible |
| Operate | Pooja creates bookings, LR, assigns drivers | "Better than paper" | Learning curve | Digital LR in his own number series; print / share PDF |
| Return loads | Trucks empty in Delhi | "Need loads back" | Wasted trips | "Find loads near my trucks", return-load alerts |
| Grow | Shares his profile & routes on WhatsApp | "Looks professional" | — | Shareable profile & route poster (P2) |

## J4. Ravi, independent driver

| Stage | What he does | Thinking / feeling | Pain risk | What we do |
|---|---|---|---|---|
| Install | Friend shares app link on WhatsApp | "Is it free?" | Data/storage worry | Small app; "Free for drivers" message |
| Sign up | OTP; picks "Driver with own truck"; enters truck number | "Hope it's quick" | Typing difficulty | Vehicle number keypad layout; type picker with images; 4 screens max |
| Post | After unloading in Delhi: "Empty at Delhi → Rajkot, 26 Dec, ₹25,000" | "Will someone call?" | Long forms | **Under 60 seconds**; location pre-filled; reuse last post |
| Wait | Receives calls / enquiries | "Real customer or fraud?" | Fake loads asking for "token money" | Customer verification signal; **"Never pay to get a load"** warning; report button |
| Find | Searches loads near Delhi going west | "Anything on my way?" | Too many irrelevant loads | Sort by "on my way home"; filter by his truck's capacity |
| Book | Agrees with customer, booking created | "Will they pay?" | Payment disputes | Booking record with agreed amount + advance; customer's history & rating |
| Deliver | Uploads POD photo | "Done" | — | One-tap POD; review prompt |
| Repeat | Gets alert for next return load | "This saves empty trips" | Notification fatigue | Throttled alerts; daily digest option |

## J5. Manoj, agency driver

| Stage | Action | Our support |
|---|---|---|
| Join | Gets SMS invite, logs in with OTP | No forms; agency already filled details |
| Trip assigned | Sees pickup, drop, contact, LR number | One "Current trip" screen |
| Update | Taps big buttons: Reached pickup → Loaded → Started → Reached → Delivered | Works on weak network (queued updates); Hindi in P2 |
| Proof | Takes POD photo | Camera opens directly; auto-compress |
| Location | (P2) Shares live location during trip | Battery-friendly background tracking only during active trip |

## J6. Priya, admin

| Stage | Action | Our support |
|---|---|---|
| Morning | Opens verification queue (GST, DL, RC) | Side-by-side: document image vs entered data vs API result; approve/reject with reason templates |
| Moderation | Reviews auto-flagged listings | Flag reason highlighted ("contains UPI ID"); one-click remove + warn |
| Reports | Handles fraud reports | Full context: chat, listings, related accounts (same device/phone/RC) |
| Support | Agency calls for help | Search by phone / vehicle number / LR number; view-as (read-only, audited) |
| Growth | Imports an agency's Excel of routes | Bulk import tool with validation preview |

---

## Design implications (summary)

1. **Speed over completeness**: post first, complete profile later.
2. **Trust is the product**: badges, reviews from real bookings, response time, safety warnings everywhere money is mentioned.
3. **Drivers ≠ office users**: driver screens use big buttons, pictures, minimal typing, offline tolerance.
4. **Agencies need operating tools, not just leads**: LR, bookings, drivers, documents keep them coming back daily.
5. **WhatsApp is the real notification channel** in India: push is good, WhatsApp is better for important events.
6. **Rare lanes need smart matching**: without en-route and extension matches, most searches show nothing in the early months.
