// Preview types. In M1+ these come from @tx/contracts (shared with the API).

export type Role = "customer" | "agency" | "driver";

export type City = {
  name: string;
  state: string;
  lat: number;
  lng: number;
  hub?: boolean;
};

export type VehicleType = {
  code: string;
  name: string;
  short: string;
  capacityKg: number;
  /** Demo per-km rate in ₹ used for indicative estimates. Real values are set by admin. */
  perKm: number;
};

export type BodyType = "Open" | "Closed" | "Container";

export type Carrier = {
  slug: string;
  name: string;
  kind: "agency" | "driver";
  city: string;
  since: number;
  trucks: number;
  regularRoutes: number;
  rating: number;
  reviews: number;
  replyMinutes: number;
  replyRatePct: number;
  completedTrips: number;
  about: string;
};

export type MatchKind = "direct" | "on-route" | "extension" | "regular";

export type PriceBasis = "expected" | "agency-rate" | "estimate";

export type ResultItem = {
  id: string;
  kind: MatchKind;
  carrier: Carrier;
  vehicle: VehicleType;
  body: BodyType;
  /** Where the truck starts and ends its own trip */
  from: string;
  to: string;
  via: string[];
  /** Availability window (YYYY-MM-DD) for truck posts */
  availableFrom?: string;
  availableTo?: string;
  /** For regular routes */
  schedule?: string;
  transitDays?: string;
  price: number;
  priceBasis: PriceBasis;
  /** Extra km the truck drives for this customer (extension / detour) */
  extraKm?: number;
  /** Max extra km the transporter allows */
  maxExtraKm?: number;
  tripKm: number;
  postedAgo: string;
};

export type ResultGroup = {
  kind: MatchKind;
  title: string;
  subtitle: string;
  items: ResultItem[];
};

export type SearchQuery = {
  from: string;
  to: string;
  date: string;
  weightKg: number;
  vehicle?: string;
};

export type SearchResults = {
  query: SearchQuery;
  from: City;
  to: City;
  tripKm: number;
  estimate: { min: number; max: number };
  groups: ResultGroup[];
  total: number;
};
