# 08 — Smart Route Matching Engine

This is the most important feature. In the first months, most searches will be on lanes with **no direct truck**. Without smart matching, the platform looks empty. With it, a Rajkot → Delhi truck also serves Rajkot → Jaipur (on the way) and Rajkot → Dehradun (short extension).

---

## 1. What can match a customer's search

| Match type | Meaning | Example for search **Rajkot → Dehradun** |
|---|---|---|
| **DIRECT** | Truck origin near pickup **and** truck destination near drop | Truck: Rajkot → Dehradun |
| **EN_ROUTE** | Truck's road path passes near pickup **and** drop, in the right order | Truck: Jamnagar → Dehradun: its road path passes through Rajkot, so it matches. A truck Ahmedabad → Dehradun does **not** (Rajkot is behind its start point) |
| **EXTENSION** | Pickup near truck origin; drop is **beyond** truck destination but within the carrier's allowed extra km | Truck: Rajkot → Delhi, `maxExtensionKm = 300`; Delhi → Dehradun ≈ 250 km ✔ |
| **OPEN_DESTINATION** | Truck is empty near pickup and will go anywhere (or to preferred states that include the drop) | Truck: empty at Rajkot, "any destination" |
| **REGULAR_ROUTE** | An agency's scheduled route serves the lane on that date (direct, en-route or extension logic applied to the route's path) | Agency route Rajkot → Delhi → Dehradun, departs Mon & Thu |

**The carrier controls it:** `acceptsEnRoute` (default on), `maxDetourKm` (default 50), `maxExtensionKm` (default 0, so off until the carrier sets it). We never show a truck for a trip its owner did not allow.

## 2. Inputs

| Input | Source |
|---|---|
| Pickup point & drop point | Place (city/town/hub) or exact address → lat/lng |
| Date + flexibility | Date picker, default ±1 day |
| Weight, (volume P2) | Form |
| Vehicle types (optional) | Picker; if empty, inferred from weight |
| Load type | FTL (MVP) / PTL (P2) |
| Filters | Verified only, max price, min rating |

## 3. Pipeline

```mermaid
flowchart LR
  Q[Search query] --> N[Normalise<br/>places → points, date window,<br/>vehicle-type compatibility set]
  N --> C[Candidate retrieval<br/>PostGIS, indexed<br/>~ up to 500 rows]
  C --> F[Hard filters<br/>date overlap, capacity, vehicle,<br/>status, blocked, moderation]
  F --> D[Detour / extension check<br/>road-distance estimate ≤ carrier limit]
  D --> S[Scoring<br/>weighted factors]
  S --> P[Indicative price per item]
  P --> G[Group, de-duplicate, paginate]
  G --> R[Response + SearchLog]
```

### 3.1 Normalise

- Pickup `O` and drop `D` become geography points.
- Trip distance `dOD` = stored lane distance if `LaneGeometry(O,D)` exists, else straight-line × **India road factor 1.3** (admin setting).
- Date window = `[date − flex, date + flex]`.
- Compatible vehicle types: chosen types, or all types with `capacityKgMax ≥ weight` (FTL) and a sensible upper bound (no 40 ft trailer for 500 kg, but still allowed if the user picks it).

### 3.2 Candidate retrieval (one SQL query per source)

Radius defaults (admin settings): pickup radius `rO = 40 km` (metro) / `60 km` (rural); drop radius `rD` same; corridor width `W = 25 km`.

```sql
-- :o, :d are geography points; distances in metres
WITH q AS (SELECT :o::geography AS o, :d::geography AS d)
SELECT tp.id,
  CASE
    WHEN ST_DWithin(tp."originPoint", q.o, :rO)
     AND tp."destinationPoint" IS NOT NULL
     AND ST_DWithin(tp."destinationPoint", q.d, :rD)                       THEN 'DIRECT'
    WHEN tp."acceptsEnRoute" AND lg."path" IS NOT NULL
     AND ST_DWithin(lg."path", q.o, :W) AND ST_DWithin(lg."path", q.d, :W)
     AND ST_LineLocatePoint(lg."path"::geometry, q.o::geometry)
       < ST_LineLocatePoint(lg."path"::geometry, q.d::geometry)            THEN 'EN_ROUTE'
    WHEN ST_DWithin(tp."originPoint", q.o, :rO) AND tp."maxExtensionKm" > 0
     AND tp."destinationPoint" IS NOT NULL
     AND ST_DWithin(tp."destinationPoint", q.d, tp."maxExtensionKm" * 1000) THEN 'EXTENSION'
    WHEN ST_DWithin(tp."originPoint", q.o, :rO) AND tp."anyDestination"     THEN 'OPEN_DESTINATION'
  END AS match_type,
  ST_Distance(tp."originPoint", q.o) AS origin_gap_m
FROM truck_posts tp
LEFT JOIN lane_geometries lg ON lg.id = tp."laneGeometryId"
CROSS JOIN q
WHERE tp.status = 'ACTIVE' AND tp."moderationStatus" = 'OK'
  AND tp."availableFrom" <= :windowEnd AND tp."availableTo" >= :windowStart
  AND tp."vehicleTypeId" = ANY(:vehicleTypeIds)
  AND tp."capacityKg" >= :weightKg
  AND (   ST_DWithin(tp."originPoint", q.o, GREATEST(:rO, :W))   -- index-friendly pre-filter
       OR (lg."path" IS NOT NULL AND ST_DWithin(lg."path", q.o, :W)))
LIMIT 500;
```

- Uses the **partial GiST indexes** on active posts and the lane path index.
- Open-destination trucks with `preferredStateCodes` match only if the drop's state is in the list (or the list is empty).
- **Regular routes**: same query against `routes` joined to `lane_geometries`, plus a **schedule filter**: `DAILY`, or `WEEKLY` with a weekday inside the date window, or `ON_DEMAND` (shown as "on request").
- **Via cities** (`truck_post_stops`, `route_stops`) are already part of the stored path, because the path is computed through them.

### 3.3 Detour and extension check (application code)

Road-distance estimate `rd(a,b)` = stored lane distance if cached, else straight-line × 1.3.

| Match | Extra distance for the carrier | Accept if |
|---|---|---|
| DIRECT | `rd(truckOrigin, O) + rd(D, truckDest)` | ≤ `maxDetourKm` (gaps inside radius are usually small) |
| EN_ROUTE | `rd(truckOrigin,O) + dOD + rd(D,truckDest) − tripDistance` ≈ 2 × off-path gap at O and D | ≤ `maxDetourKm` **and** ≤ 15% of truck trip (admin setting) |
| EXTENSION | `rd(truckDest, D)` | ≤ `maxExtensionKm` |
| OPEN_DESTINATION | `rd(truckLocation, O)` (empty km to reach pickup) | ≤ pickup radius |

The extra km is shown to the customer ("+250 km extension, transporter allows up to 300 km") and used in scoring and pricing.

### 3.4 Scoring

`score = 100 × Σ (weight × factor)` where every factor is between 0 and 1. Weights are **admin settings** (`matching.weights`) so we can tune without deploying.

| Factor | Default weight | How it's computed |
|---|---|---|
| Match quality | 0.25 | DIRECT 1.0 · REGULAR_ROUTE (direct) 0.9 · EN_ROUTE 0.8 · EXTENSION 0.65 · OPEN_DESTINATION 0.6; minus a penalty for extra km |
| Date fit | 0.15 | 1.0 exact date; −0.25 per day away |
| Vehicle fit | 0.10 | Capacity utilisation: best when the load uses 50–100% of capacity; requested body type match |
| Trust | 0.20 | Verification tier, badges, rating (Bayesian average), account age |
| Responsiveness | 0.10 | Response rate & median response time (last 90 days) |
| Freshness | 0.10 | Hours since `lastConfirmedAt` / last activity |
| Price fit | 0.05 | Expected/rate-card price vs indicative estimate and customer budget |
| Reliability | 0.05 | Completed bookings, low cancellation & no-show rate |
| *Featured boost* | 0 (dormant) | Phase 2 paid feature, always labelled "Featured" |

Rules on top of the score:
- **Diversity:** max 3 results per carrier on the first page.
- **Safety floor:** suspended/flagged carriers are never shown; brand-new unverified carriers are mixed in (not buried) so new supply gets a chance, but marked "New".
- **Ties:** prefer verified, then fresher.

### 3.5 Indicative price per result

Shown in this order of preference, always with a label:

| Priority | Basis | Label shown |
|---|---|---|
| 1 | Carrier's rate card for that lane + vehicle type | "Agency rate · indicative" |
| 2 | Carrier's expected rate on the truck post | "Expected by transporter" |
| 3 | Platform estimate | "Estimated · indicative" |

**Platform estimate formula:**

```
base      = tripKm × perKmRate(vehicleType)
diesel    = base × (currentDieselPrice(originState) / baseDieselPrice)   ← fuel-linked
direction = diesel × backhaulFactor(lane)                                  ← return-heavy lanes are cheaper
extra     = extraKm × perKmRate × 0.8                                      ← extension/detour
estimate  = max(minimumCharge(vehicleType), direction + extra)
range     = estimate × [0.9 , 1.1]   (rounded to ₹500)
```

Sanity check with the brief's example: Delhi → Rajkot ≈ 1,100 km at ₹25,000 for a 20 ft truck ≈ ₹23/km on a return trip. The admin sets real per-km rates from market research before launch. In Phase 3, quotes collected on the platform calibrate these numbers per lane.

**Only a quote is a confirmed price.** Indicative prices are never binding.

## 4. Reverse matching (push side)

When **supply** appears, we look for **demand**, and the other way round.

| Trigger | We search | We notify |
|---|---|---|
| New / reposted truck post or new route | Open load posts + saved searches (kind=TRUCKS) that this truck matches | Customers: "Truck available Delhi → Rajkot on 26 Dec" |
| New load post | Active truck posts + routes + saved searches (kind=LOADS) | Carriers: "New load Surat → Kolkata, 9 T, 2 Jan" |
| Truck post about to expire with no enquiries | Loads near the truck's current location going anywhere | Carrier: "3 loads near Delhi you may like" |

Runs in the `matching` queue (never during the user's request). **Anti-spam rules** (admin settings):
- Max **5 match alerts per user per day**; extra ones go into a daily 08:00 digest.
- Same pair (load × truck) is notified once only.
- Quiet hours 22:00–07:00 (push held, WhatsApp held).
- Each load post notifies at most the **top 30 carriers** by score, in waves (top 10 now, next 20 after 2 h if no quotes).

## 5. Performance targets & caching

| Item | Target / approach |
|---|---|
| Search latency | p95 < 500 ms server-side at 50,000 active listings |
| Candidate query | < 100 ms with partial GiST indexes |
| Result cache | Redis, key = normalised query, TTL 60 s (popular lanes) |
| Lane geometry | Computed once per (origin, destination, via) and stored forever; re-computed only if a provider improves |
| Road factor | One number in settings, refined per state later |
| Scaling | Read replica for search queries at Stage 2; later a separate matching service if needed |

## 6. Edge cases

| Case | Handling |
|---|---|
| Pickup in a village not in places table | Use nearest place by GPS / pincode; radius search still works on points |
| Same city (intra-city) search | Show message: inter-city only for now |
| Very long trips (Kerala → Assam) | Corridor test uses the stored path, so it works the same |
| Truck path missing (geometry job pending) | Only DIRECT / EXTENSION / OPEN matches until the path is stored (usually seconds) |
| Customer weight > any truck | Suggest splitting or bigger vehicle types |
| Over-matching (too many weak results) | Minimum score threshold (setting, default 35) |
| Direction mistakes (return trip on same road) | `ST_LineLocatePoint` order check (pickup before drop along the path) |
| Truck already booked but post not updated | Freshness decay + "Still available?" pings + customer can report "not available" |

## 7. Phase 2 and Phase 3 upgrades

- **PTL:** match on `availableCapacityKg` / `availableVolumeCft`; chargeable weight = max(actual, volumetric); capacity holds (15 min) then atomic confirm; multi-stop sequencing.
- **Live position:** use the driver app's last GPS ping instead of the post's origin for "near me" matches.
- **Learning to rank (P3):** train on outcomes (contact → enquiry → booking → completed without dispute) to tune the weights automatically.
- **Price intelligence (P3):** lane price index from real quotes (median, p25–p75, trend), shown to both sides.

## 8. How we will test it

- **Golden test set:** 50 hand-made scenarios with known correct answers (e.g. "Rajkot→Delhi truck with 300 km extension must appear for Rajkot→Dehradun; must NOT appear for Rajkot→Lucknow (≈550 km beyond Delhi)").
- Integration tests run against a real PostGIS database (Testcontainers) with seeded places and lane paths.
- Load test (k6) with 50,000 synthetic active posts before launch.
