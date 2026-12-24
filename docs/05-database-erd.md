# 05 — Database ER Diagrams

The full schema has **67 tables**. It is easier to read as six domain diagrams. Only key columns are shown; full columns are in [06-database-schema.prisma](06-database-schema.prisma).

Notation: `||--o{` = one-to-many, `||--o|` = one-to-zero-or-one, `}o--o{` = many-to-many (via a join table).

---

## 1. Identity & organisations

```mermaid
erDiagram
  USER ||--o{ MEMBERSHIP : "belongs to"
  ORGANIZATION ||--o{ MEMBERSHIP : has
  ORGANIZATION ||--o{ INVITE : sends
  USER ||--o{ SESSION : has
  USER ||--o{ DEVICE : uses
  DEVICE ||--o{ SESSION : "logged in on"
  USER ||--o{ CONSENT_RECORD : gives
  USER |o--o{ USER : "referred"
  ORGANIZATION ||--o{ ORG_COUNTER : "LR / invoice series"
  PLACE ||--o{ ORGANIZATION : "base city"

  USER {
    uuid id PK
    string phone UK "+91…"
    string name
    enum status
    string referralCode UK
  }
  ORGANIZATION {
    uuid id PK
    enum type "CUSTOMER | AGENCY | INDEPENDENT_DRIVER"
    string name
    string slug UK
    string gstin
    int verificationTier
    decimal ratingAvg
    int trustScore
    string planCode "FREE (dormant billing)"
  }
  MEMBERSHIP {
    uuid orgId FK
    uuid userId FK
    enum role "OWNER | MANAGER | STAFF | DRIVER"
  }
  SESSION {
    uuid id PK
    uuid familyId "token rotation family"
    string refreshTokenHash UK
    datetime expiresAt
  }
```

**Key idea:** everything business-related belongs to an **Organization**. An independent driver is an organisation with one member. A user can be a member of several organisations.

## 2. Locations & catalogue (master data)

```mermaid
erDiagram
  STATE ||--o{ DISTRICT : has
  STATE ||--o{ PLACE : has
  DISTRICT ||--o{ PLACE : has
  PLACE ||--o{ PINCODE : covers
  STATE ||--o{ DIESEL_PRICE : has
  PLACE ||--o{ LANE_GEOMETRY : "origin"
  PLACE ||--o{ LANE_GEOMETRY : "destination"
  VEHICLE_TYPE ||--o{ PRICING_PARAMETER : "per-km rate"
  GOODS_CATEGORY |o--o{ GOODS_CATEGORY : parent

  PLACE {
    uuid id PK
    string name
    string slug UK "rajkot-gujarat"
    enum type
    float lat
    float lng
    geography location "Point, GiST index"
  }
  PINCODE {
    string code PK
    uuid placeId FK
    geography location
  }
  LANE_GEOMETRY {
    uuid id PK
    uuid originPlaceId FK
    uuid destinationPlaceId FK
    string viaKey
    decimal distanceKm
    geography path "LineString, GiST index"
  }
  VEHICLE_TYPE {
    uuid id PK
    string code UK "HCV_32FT_MXL"
    enum category
    enum defaultBodyType
    int capacityKgMax
  }
```

## 3. Fleet & supply (vehicles, drivers, routes, rates, truck posts)

```mermaid
erDiagram
  ORGANIZATION ||--o{ VEHICLE : owns_or_attaches
  ORGANIZATION ||--o{ DRIVER : employs
  USER |o--o| DRIVER : "app login"
  DRIVER |o--o{ VEHICLE : "currently drives"
  VEHICLE_TYPE ||--o{ VEHICLE : classifies
  ORGANIZATION ||--o{ ROUTE : publishes
  ROUTE ||--o{ ROUTE_STOP : "via cities"
  ROUTE }o--o{ VEHICLE_TYPE : "ROUTE_VEHICLE_TYPE"
  ROUTE |o--o{ RATE_CARD : priced_by
  ORGANIZATION ||--o{ RATE_CARD : sets
  ORGANIZATION ||--o{ TRUCK_POST : posts
  VEHICLE |o--o{ TRUCK_POST : "listed in"
  TRUCK_POST ||--o{ TRUCK_POST_STOP : "via cities"
  LANE_GEOMETRY |o--o{ ROUTE : "road path"
  LANE_GEOMETRY |o--o{ TRUCK_POST : "road path"
  TRUCK_POST ||--o{ CAPACITY_ALLOCATION : "P2 PTL"

  VEHICLE {
    uuid id PK
    uuid orgId FK
    string registrationNumber "unique per org"
    enum ownership "OWNED | ATTACHED"
    int capacityKg
    enum verificationStatus
  }
  ROUTE {
    uuid id PK
    enum frequency "DAILY | WEEKLY | ON_DEMAND"
    int_array daysOfWeek
    bool acceptsEnRoute
    int maxDetourKm
    int maxExtensionKm
  }
  TRUCK_POST {
    uuid id PK
    geography originPoint
    geography destinationPoint "null if anyDestination"
    date availableFrom
    date availableTo
    decimal expectedRate
    datetime lastConfirmedAt "freshness"
    enum status
  }
  RATE_CARD {
    uuid id PK
    enum pricingModel "PER_TRIP | PER_KM | PER_TONNE"
    decimal rate
    decimal minimumCharge
    enum gstMode
  }
```

## 4. Demand & connections (load posts, enquiries, chat, quotes)

```mermaid
erDiagram
  ORGANIZATION ||--o{ LOAD_POST : posts
  LOAD_POST }o--o{ VEHICLE_TYPE : "LOAD_POST_VEHICLE_TYPE"
  GOODS_CATEGORY ||--o{ LOAD_POST : classifies
  USER ||--o{ SAVED_SEARCH : "alerts"
  ORGANIZATION ||--o{ CONTACT_REVEAL : "viewer"
  ORGANIZATION ||--o{ CONTACT_REVEAL : "target"
  ORGANIZATION ||--o{ ENQUIRY : "from"
  ORGANIZATION ||--o{ ENQUIRY : "to"
  TRUCK_POST |o--o{ ENQUIRY : about
  LOAD_POST |o--o{ ENQUIRY : about
  ROUTE |o--o{ ENQUIRY : about
  ENQUIRY ||--o{ MESSAGE : chat
  ENQUIRY ||--o{ QUOTE : has
  QUOTE |o--o{ MESSAGE : "quote card"

  LOAD_POST {
    uuid id PK
    geography pickupPoint
    geography dropPoint
    int weightKg
    date pickupDate
    decimal budgetAmount "optional"
    enum status
  }
  ENQUIRY {
    uuid id PK
    string number UK
    enum direction
    enum status
    uuid groupId "multi-carrier batch"
    datetime firstResponseAt
  }
  QUOTE {
    uuid id PK
    decimal amount
    bool loadingIncluded
    bool tollIncluded
    enum gstMode
    datetime validUntil
    enum status
  }
  CONTACT_REVEAL {
    uuid id PK
    enum contextType
    datetime createdAt "quota & audit"
  }
```

## 5. Bookings & trust

```mermaid
erDiagram
  ENQUIRY |o--o| BOOKING : "becomes"
  QUOTE |o--o| BOOKING : "accepted as"
  ORGANIZATION |o--o{ BOOKING : "customer"
  ORGANIZATION ||--o{ BOOKING : "carrier"
  VEHICLE |o--o{ BOOKING : uses
  DRIVER |o--o{ BOOKING : drives
  BOOKING ||--o{ BOOKING_EVENT : timeline
  BOOKING ||--o{ DOCUMENT : "LR, POD, e-way bill"
  BOOKING ||--o{ REVIEW : "rated in"
  BOOKING ||--o{ DISPUTE : "disputed in"
  BOOKING ||--o{ LOCATION_PING : "P2 tracking"
  ORGANIZATION ||--o{ VERIFICATION : requests
  VERIFICATION ||--o{ DOCUMENT : evidence
  ADMIN_USER |o--o{ VERIFICATION : reviews
  USER ||--o{ REPORT : files
  ADMIN_USER |o--o{ REPORT : handles
  ORGANIZATION ||--o{ TRUST_SIGNAL : flagged
  ADMIN_USER ||--o{ BLOCKLIST : maintains
  ORGANIZATION ||--o{ ORG_BLOCK : blocks

  BOOKING {
    uuid id PK
    string bookingNumber UK
    enum source "QUOTE | DIRECT_ENTRY"
    decimal agreedAmount
    enum paymentBasis "PAID | TO_PAY | TO_BE_BILLED"
    string lrNumber "unique per carrier"
    string ewayBillNumber
    enum status
  }
  REVIEW {
    uuid id PK
    int rating "1-5"
    string_array tags
    enum status
  }
  VERIFICATION {
    uuid id PK
    enum subjectType
    enum type "GSTIN | DL | RC | ..."
    enum status
    enum method "API | MANUAL"
    string inputHash "no plain numbers"
  }
```

## 6. Platform (notifications, admin, billing, audit)

```mermaid
erDiagram
  USER ||--o{ NOTIFICATION : receives
  NOTIFICATION ||--o{ NOTIFICATION_DELIVERY : "per channel"
  USER ||--o{ NOTIFICATION_PREFERENCE : sets
  ADMIN_USER ||--o{ ADMIN_USER_ROLE : has
  ADMIN_ROLE ||--o{ ADMIN_USER_ROLE : grants
  ADMIN_USER ||--o{ ADMIN_SESSION : has
  PLAN ||--o{ SUBSCRIPTION : "dormant"
  ORGANIZATION ||--o{ SUBSCRIPTION : "dormant"
  ORGANIZATION ||--o| CREDIT_WALLET : "dormant"
  CREDIT_WALLET ||--o{ CREDIT_TRANSACTION : ledger
  ORGANIZATION ||--o{ PAYMENT : "dormant"
  PAYMENT |o--o{ FEATURED_LISTING : buys

  ADMIN_ROLE {
    uuid id PK
    string name UK
    string_array permissions "resource:action"
  }
  AUDIT_LOG {
    bigint id PK
    enum actorType
    string action
    json before
    json after
  }
  OUTBOX_EVENT {
    bigint id PK
    string type
    json payload
    enum status
  }
  SETTING {
    string key PK
    json value
  }
  FEATURE_FLAG {
    string key PK
    bool enabled
  }
```

`AUDIT_LOG`, `OUTBOX_EVENT`, `SEARCH_LOG`, `SETTING`, `FEATURE_FLAG`, `NOTIFICATION_TEMPLATE`, `CMS_PAGE`, `FAQ`, `BANNER` have no foreign keys on purpose: they are append-only logs or global configuration.
