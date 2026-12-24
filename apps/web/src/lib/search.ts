import { addDays, istDateString, roundToStep } from "@tx/utils";
import { CITIES, VEHICLE_TYPES, carrierBySlug, findCity, findVehicle } from "./data";
import type {
  City,
  ResultGroup,
  ResultItem,
  SearchQuery,
  SearchResults,
  VehicleType,
} from "./types";

/*
 * PREVIEW ONLY: a tiny stand-in for the real matching engine (docs/08-matching-engine.md).
 * It creates believable sample results for any two cities so the design can be reviewed.
 * In M4 this is replaced by the API (PostGIS road-path matching).
 */

/** Straight-line distance × road factor ≈ road distance in India. */
const ROAD_FACTOR = 1.25;
const MIN_CHARGE = 5000;

export const DEFAULT_SEARCH = { from: "Rajkot", to: "Dehradun", weightKg: 2000 } as const;

function straightKm(a: City, b: City): number {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function roadKm(a: City, b: City): number {
  return Math.round(straightKm(a, b) * ROAD_FACTOR);
}

export function estimateTrip(km: number, vehicle: VehicleType) {
  const base = Math.max(MIN_CHARGE, km * vehicle.perKm);
  return { mid: roundToStep(base), min: roundToStep(base * 0.9), max: roundToStep(base * 1.1) };
}

/** Smallest truck that fits the weight, plus a bigger option. */
function pickVehicles(weightKg: number, code?: string): [VehicleType, VehicleType] {
  const last = VEHICLE_TYPES[VEHICLE_TYPES.length - 1]!;
  const chosen = findVehicle(code);
  if (chosen) {
    const next = VEHICLE_TYPES.find((v) => v.capacityKg > chosen.capacityKg) ?? chosen;
    return [chosen, next];
  }
  const fit = VEHICLE_TYPES.find((v) => v.capacityKg >= weightKg) ?? last;
  const index = VEHICLE_TYPES.indexOf(fit);
  return [fit, VEHICLE_TYPES[Math.min(index + 2, VEHICLE_TYPES.length - 1)] ?? last];
}

/** A city "behind" the pickup, so a truck from there passes through the pickup on its way. */
function findOnRouteOrigin(from: City, to: City, tripKm: number) {
  let best: { city: City; detourKm: number } | undefined;
  for (const city of CITIES) {
    if (city.name === from.name || city.name === to.name) continue;
    const gap = roadKm(city, from);
    if (gap < 60 || gap > 450) continue;
    const ownTrip = roadKm(city, to);
    const detourKm = gap + tripKm - ownTrip;
    if (detourKm <= ownTrip * 0.12 && (!best || detourKm < best.detourKm))
      best = { city, detourKm };
  }
  return best;
}

/** A hub before the destination; a truck going there could drive a little extra. */
function findExtensionHub(from: City, to: City, tripKm: number) {
  let best: { city: City; extraKm: number } | undefined;
  for (const city of CITIES) {
    if (!city.hub || city.name === from.name || city.name === to.name) continue;
    const extraKm = roadKm(city, to);
    if (extraKm < 60 || extraKm > 400) continue;
    if (roadKm(from, city) >= tripKm) continue;
    if (!best || extraKm < best.extraKm) best = { city, extraKm };
  }
  return best;
}

type Params = Record<string, string | string[] | undefined>;

/** Reads search params, falling back to the sample route for unknown cities. */
export function parseSearchQuery(params: Params): { query: SearchQuery; unknownCities: string[] } {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
  };
  const unknownCities: string[] = [];
  const resolve = (raw: string | undefined, fallback: string) => {
    if (!raw) return fallback;
    const city = findCity(raw);
    if (!city) unknownCities.push(raw);
    return city?.name ?? fallback;
  };
  const rawDate = get("date") ?? "";
  const weight = Number(get("weight"));
  return {
    query: {
      from: resolve(get("from"), DEFAULT_SEARCH.from),
      to: resolve(get("to"), DEFAULT_SEARCH.to),
      date: /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : istDateString(2),
      weightKg:
        Number.isFinite(weight) && weight > 0 ? Math.round(weight) : DEFAULT_SEARCH.weightKg,
      vehicle: findVehicle(get("vehicle"))?.code,
    },
    unknownCities,
  };
}

export function toSearchParams(query: SearchQuery): string {
  const params = new URLSearchParams({
    from: query.from,
    to: query.to,
    date: query.date,
    weight: String(query.weightKg),
  });
  if (query.vehicle) params.set("vehicle", query.vehicle);
  return params.toString();
}

export function buildResults(query: SearchQuery): SearchResults {
  const from = findCity(query.from) ?? findCity(DEFAULT_SEARCH.from)!;
  const to = findCity(query.to) ?? findCity(DEFAULT_SEARCH.to)!;
  const tripKm = roadKm(from, to);
  const [small, big] = pickVehicles(query.weightKg, query.vehicle);
  const estimate = estimateTrip(tripKm, small);
  const date = query.date;
  const groups: ResultGroup[] = [];

  if (from.name === to.name) {
    return { query, from, to, tripKm: 0, estimate: { min: 0, max: 0 }, groups, total: 0 };
  }

  groups.push({
    kind: "direct",
    title: "Direct trucks",
    subtitle: `Going from ${from.name} to ${to.name}`,
    items: [
      {
        id: "direct-1",
        kind: "direct",
        carrier: carrierBySlug("bharat-roadlines"),
        vehicle: small,
        body: "Open",
        from: from.name,
        to: to.name,
        via: [],
        availableFrom: date,
        availableTo: addDays(date, 1),
        price: roundToStep(estimate.mid * 1.04),
        priceBasis: "expected",
        tripKm,
        postedAgo: "2 hours ago",
      },
      {
        id: "direct-2",
        kind: "direct",
        carrier: carrierBySlug("ravi-owner-driver"),
        vehicle: big,
        body: "Closed",
        from: from.name,
        to: to.name,
        via: [],
        availableFrom: addDays(date, -1),
        availableTo: addDays(date, 1),
        price: roundToStep(estimateTrip(tripKm, big).mid * 0.9),
        priceBasis: "expected",
        tripKm,
        postedAgo: "Today, 9:10 am",
      },
    ],
  });

  const origin = findOnRouteOrigin(from, to, tripKm);
  if (origin) {
    groups.push({
      kind: "on-route",
      title: `Trucks passing through ${from.name}`,
      subtitle: `These trucks start near ${from.name} and go to ${to.name} on the same road.`,
      items: [
        {
          id: "route-1",
          kind: "on-route",
          carrier: carrierBySlug("gurpreet-owner-driver"),
          vehicle: big,
          body: "Open",
          from: origin.city.name,
          to: to.name,
          via: [from.name],
          availableFrom: date,
          availableTo: date,
          price: estimate.mid,
          priceBasis: "estimate",
          extraKm: Math.max(0, origin.detourKm),
          maxExtraKm: 100,
          tripKm: roadKm(origin.city, to),
          postedAgo: "Yesterday",
        },
      ],
    });
  }

  const hub = findExtensionHub(from, to, tripKm);
  if (hub) {
    const hubKm = roadKm(from, hub.city);
    const allowed = Math.ceil((hub.extraKm + 40) / 50) * 50;
    const items: ResultItem[] = [
      {
        id: "extend-1",
        kind: "extension",
        carrier: carrierBySlug("highway-star-logistics"),
        vehicle: small,
        body: "Closed",
        from: from.name,
        to: hub.city.name,
        via: [],
        availableFrom: date,
        availableTo: addDays(date, 2),
        price: estimateTrip(hubKm + hub.extraKm, small).mid,
        priceBasis: "estimate",
        extraKm: hub.extraKm,
        maxExtraKm: allowed,
        tripKm: hubKm,
        postedAgo: "3 hours ago",
      },
      {
        id: "extend-2",
        kind: "extension",
        carrier: carrierBySlug("sagar-freight-carriers"),
        vehicle: big,
        body: "Container",
        from: from.name,
        to: hub.city.name,
        via: [],
        availableFrom: addDays(date, 1),
        availableTo: addDays(date, 2),
        price: roundToStep(estimateTrip(hubKm + hub.extraKm, big).mid * 0.95),
        priceBasis: "expected",
        extraKm: hub.extraKm,
        maxExtraKm: allowed + 100,
        tripKm: hubKm,
        postedAgo: "Yesterday",
      },
    ];
    groups.push({
      kind: "extension",
      title: `Can go a little extra to ${to.name}`,
      subtitle: `These trucks are going to ${hub.city.name}. The transporter is ready to drive about ${hub.extraKm} km more to reach ${to.name}.`,
      items,
    });
  }

  const days = Math.max(1, Math.ceil(tripKm / 450));
  groups.push({
    kind: "regular",
    title: "Regular routes by agencies",
    subtitle: "Fixed routes that run every week. Ask the agency for the next date.",
    items: [
      {
        id: "regular-1",
        kind: "regular",
        carrier: carrierBySlug("bharat-roadlines"),
        vehicle: small,
        body: "Open",
        from: from.name,
        to: to.name,
        via: hub ? [hub.city.name] : [],
        schedule: "Every Mon & Thu",
        transitDays: `${days}–${days + 1} days`,
        price: roundToStep(estimate.mid * 0.98),
        priceBasis: "agency-rate",
        tripKm,
        postedAgo: "Updated this week",
      },
    ],
  });

  return {
    query,
    from,
    to,
    tripKm,
    estimate: { min: estimate.min, max: estimate.max },
    groups,
    total: groups.reduce((sum, g) => sum + g.items.length, 0),
  };
}

export function findResult(query: SearchQuery, id: string): ResultItem | undefined {
  return buildResults(query)
    .groups.flatMap((g) => g.items)
    .find((item) => item.id === id);
}
