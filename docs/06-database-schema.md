# 06 — Database Schema Notes

The schema itself is in [06-database-schema.prisma](06-database-schema.prisma) (**67 tables, 66 enums, validated with Prisma 6**). This document explains the conventions and the parts Prisma cannot express (PostGIS, constraints, partitioning).

## 1. Conventions

| Topic | Rule |
|---|---|
| Database | PostgreSQL 16+ with extensions `postgis`, `pg_trgm`, `btree_gist` |
| Table names | snake_case plural (`truck_posts`) via `@@map` |
| Column names | camelCase (`availableFrom`). In raw SQL, quote them: `"availableFrom"` |
| Primary keys | UUID v7 (time-ordered: good index locality) as native `uuid`. Logs use `bigint` auto-increment |
| Money | `Decimal(12,2)` rupees. Never floats for money |
| Weight / volume | `Int` kg / `Int` cubic feet |
| Time | `timestamptz` for moments; `date` for calendar days (availability, pickup date). Display in IST |
| Soft delete | `deletedAt` on users & organisations; listings use status (`CANCELLED`, `REMOVED`) |
| Sensitive numbers | PAN, DL number, document numbers: encrypted (`…Enc` bytes, AWS KMS envelope encryption) + HMAC (`…Hash`) for duplicate checks. Never stored in plain text |
| Phone numbers | E.164 (`+919876543210`), validated as Indian mobile |
| Vehicle numbers | Stored normalised without spaces (`GJ03AB1234`, BH series `22BH1234AA`); displayed formatted (`GJ 03 AB 1234`) |
| Org scoping | Every business table has `orgId`; the API injects the org filter automatically (see 10-backend-structure) |

## 2. Table inventory by domain

| Domain | Tables | Phase |
|---|---|---|
| Identity | users, consent_records, sessions, devices | MVP |
| Organisations | organizations, memberships, invites, org_counters | MVP |
| Locations | states, districts, places, pincodes, lane_geometries | MVP |
| Catalogue | vehicle_types, goods_categories | MVP |
| Fleet | vehicles, drivers | MVP |
| Supply | routes, route_stops, route_vehicle_types, rate_cards, truck_posts, truck_post_stops | MVP |
| Demand | load_posts, load_post_vehicle_types, saved_searches, search_logs | MVP |
| Connect | contact_reveals, enquiries, messages, quotes | MVP |
| Bookings | bookings, booking_events | MVP |
| Trust | reviews, verifications, documents, reports, disputes, trust_signals, blocklist, org_blocks | MVP |
| Notifications | notifications, notification_deliveries, notification_preferences, notification_templates | MVP |
| Content & pricing | cms_pages, faqs, banners, lane_pages, pricing_parameters, diesel_prices | MVP |
| Billing (dormant) | plans, subscriptions, credit_wallets, credit_transactions, featured_listings, payments | P2 |
| Admin & platform | admin_users, admin_roles, admin_user_roles, admin_sessions, audit_logs, settings, feature_flags, outbox_events | MVP |
| Phase 2 | capacity_allocations, location_pings | P2 |

## 3. PostGIS: points, paths and indexes

Prisma cannot write PostGIS columns, so we use this pattern:

1. Prisma writes plain `lat` / `lng` floats.
2. A **database trigger** fills the `geography` column from them on insert/update.
3. Spatial queries run as **raw SQL** (Prisma TypedSQL) inside the matching module.

Hand-written migration SQL (added after Prisma's generated migration):

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- Generic helper: lat/lng → geography point
CREATE OR REPLACE FUNCTION tx_point(lat double precision, lng double precision)
RETURNS geography LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE WHEN lat IS NULL OR lng IS NULL THEN NULL
              ELSE ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography END
$$;

-- places
CREATE OR REPLACE FUNCTION trg_places_point() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW."location" := tx_point(NEW."lat", NEW."lng"); RETURN NEW; END $$;
CREATE TRIGGER places_point BEFORE INSERT OR UPDATE OF "lat","lng" ON places
  FOR EACH ROW EXECUTE FUNCTION trg_places_point();
CREATE INDEX places_location_gix ON places USING GIST ("location");
CREATE INDEX places_name_trgm   ON places USING GIN ("name" gin_trgm_ops);

-- truck_posts (same pattern for load_posts pickup/drop and pincodes)
CREATE OR REPLACE FUNCTION trg_truck_posts_points() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW."originPoint"      := tx_point(NEW."originLat", NEW."originLng");
  NEW."destinationPoint" := tx_point(NEW."destinationLat", NEW."destinationLng");
  RETURN NEW;
END $$;
CREATE TRIGGER truck_posts_points BEFORE INSERT OR UPDATE ON truck_posts
  FOR EACH ROW EXECUTE FUNCTION trg_truck_posts_points();

-- Spatial indexes only over live rows (small and fast)
CREATE INDEX truck_posts_origin_gix ON truck_posts USING GIST ("originPoint")      WHERE status = 'ACTIVE';
CREATE INDEX truck_posts_dest_gix   ON truck_posts USING GIST ("destinationPoint") WHERE status = 'ACTIVE';
CREATE INDEX load_posts_pickup_gix  ON load_posts  USING GIST ("pickupPoint")      WHERE status = 'ACTIVE';
CREATE INDEX load_posts_drop_gix    ON load_posts  USING GIST ("dropPoint")        WHERE status = 'ACTIVE';
CREATE INDEX lane_geometries_path_gix ON lane_geometries USING GIST ("path");
```

## 4. Constraints Prisma cannot express

```sql
-- Sanity checks
ALTER TABLE truck_posts ADD CONSTRAINT truck_posts_dates_chk CHECK ("availableTo" >= "availableFrom");
ALTER TABLE truck_posts ADD CONSTRAINT truck_posts_capacity_chk CHECK ("capacityKg" > 0);
ALTER TABLE truck_posts ADD CONSTRAINT truck_posts_dest_chk
  CHECK ("anyDestination" OR "destinationPlaceId" IS NOT NULL);
ALTER TABLE load_posts  ADD CONSTRAINT load_posts_weight_chk CHECK ("weightKg" > 0);
ALTER TABLE reviews     ADD CONSTRAINT reviews_rating_chk CHECK ("rating" BETWEEN 1 AND 5);
ALTER TABLE quotes      ADD CONSTRAINT quotes_amount_chk CHECK ("amount" > 0);
ALTER TABLE bookings    ADD CONSTRAINT bookings_amount_chk CHECK ("agreedAmount" >= 0);
ALTER TABLE bookings    ADD CONSTRAINT bookings_customer_chk
  CHECK ("customerOrgId" IS NOT NULL OR "offPlatformCustomerName" IS NOT NULL);

-- One vehicle cannot have two ACTIVE posts with overlapping dates
ALTER TABLE truck_posts ADD CONSTRAINT truck_posts_no_overlap
  EXCLUDE USING gist (
    "vehicleId" WITH =,
    daterange("availableFrom", "availableTo", '[]') WITH &&
  ) WHERE (status = 'ACTIVE' AND "vehicleId" IS NOT NULL);

-- Only one accepted quote per enquiry
CREATE UNIQUE INDEX quotes_one_accepted ON quotes ("enquiryId") WHERE status = 'ACCEPTED';

-- [P2] PTL: never allocate more than available (used inside a transaction)
-- UPDATE truck_posts SET "availableCapacityKg" = "availableCapacityKg" - $1
--   WHERE id = $2 AND "availableCapacityKg" >= $1 RETURNING id;   -- 0 rows ⇒ full
```

## 5. Important query indexes (beyond those in the Prisma file)

| Query | Index |
|---|---|
| Place autocomplete (`"Rajk…"`) | GIN trigram on `places.name` + `aliases` (array unnested into a search column) |
| Enquiry inbox | `enquiries (toOrgId, status, createdAt DESC)` |
| Notification list | `notifications (userId, readAt, createdAt DESC)` |
| Expiry job | `truck_posts (status, expiresAt)` partial `WHERE status='ACTIVE'` |
| Freshness job | `truck_posts (lastConfirmedAt)` partial `WHERE status='ACTIVE'` |
| Document expiry | `documents (type, validTill)` |
| Reveal quota | `contact_reveals (viewerUserId, createdAt)` |

## 6. Large tables & partitioning (when they grow)

| Table | Growth | Plan |
|---|---|---|
| audit_logs | Very high | Monthly partitions (pg_partman); 2 years online, then archive to S3 |
| search_logs | High | Monthly partitions; 13 months, then keep only daily aggregates |
| notifications / notification_deliveries | High | Monthly partitions; 6 months |
| messages | Medium | Partition by month when > 50M rows |
| location_pings (P2) | Very high | Monthly partitions; 90 days retention |

Partitioned tables need the partition key in the primary key (`id, createdAt`). We convert these tables when needed (Stage 2). Until then they stay normal tables.

## 7. Data retention (to confirm with a lawyer and CA)

| Data | Keep for |
|---|---|
| OTP codes | 5 minutes (Redis only) |
| Expired sessions | 30 days after expiry |
| Server & security logs | ≥ 180 days in India (CERT-In) |
| Bookings, LR, invoices | 8 years (tax and accounting records) |
| KYC documents of deleted accounts | Deleted 30 days after account deletion unless under legal hold or dispute |
| Personal data after account deletion | Anonymised (name → "Deleted user", phone hashed); booking records kept as required by law |

## 8. Seed data (needed for All-India launch)

| Data | Source | Size |
|---|---|---|
| States & union territories with GST state codes | Government lists | 36 |
| Districts | Government lists | ~780 |
| Pincodes with lat/lng | India Post directory (open data); missing coordinates geocoded once | ~19,000+ pincodes |
| Places (cities, towns, transport hubs, industrial areas, ports) | Census towns + pincode offices + manual list of transport nagars & GIDC/MIDC areas | ~10,000 to start |
| Vehicle types | Our catalogue (below) | ~20 |
| Goods categories | Our catalogue | ~40 |
| Pricing parameters | Admin sets from market research before launch | 1 per vehicle type |
| Admin roles | System roles (see 11-admin-panel) | 7 |

**Starter vehicle catalogue** (capacities to be verified with market during seeding):

| Code | Name | Category | Typical capacity |
|---|---|---|---|
| MINI_7FT | Mini truck 7 ft | MINI | up to 1 T |
| PICKUP_8FT | Pickup 8 ft | MINI | 1–1.7 T |
| LCV_14FT | 14 ft LCV | LCV | 3.5–4 T |
| LCV_17FT | 17 ft LCV | LCV | ~5 T |
| ICV_19FT | 19 ft | ICV | ~7 T |
| ICV_20FT | 20 ft | ICV | 7–9 T |
| MCV_22FT | 22 ft | MCV | 9–10 T |
| MCV_24FT | 24 ft | MCV | 10–15 T |
| CONT_32FT_SXL | 32 ft container, single axle | HCV | 7–9 T |
| CONT_32FT_MXL | 32 ft container, multi axle | HCV | 14–18 T |
| HCV_10W | 10-wheeler | HCV | 16–19 T |
| HCV_12W | 12-wheeler | HCV | 20–25 T |
| HCV_14W | 14-wheeler | HCV | 25–30 T |
| TRAILER_40FT_FLAT | 40 ft flatbed trailer | TRAILER | 25–32 T |
| TRAILER_LOWBED | Low-bed trailer | TRAILER | 30 T+ |
| TANKER | Tanker | HCV | varies |
| TIPPER | Tipper | HCV | varies |
| REEFER | Refrigerated truck | ICV/HCV | varies |

Body type (open, closed container, flatbed, tanker, tipper, reefer…) is a separate field, so "20 ft open" and "20 ft closed" are the same vehicle type with different body types.

## 9. Migrations workflow

- `prisma migrate dev` creates SQL migrations; we **append** the hand-written SQL (triggers, constraints, partial indexes) to the same migration file.
- Every migration is reviewed and committed; production uses `prisma migrate deploy` in CI.
- Breaking changes follow **expand → migrate data → contract** (add new column, back-fill, switch code, drop old column in a later release).
