import { CARRIERS, CITIES, POPULAR_ROUTES, VEHICLE_TYPES, findCity } from "./data";
import { estimateTrip, roadKm } from "./search";
import type { City } from "./types";

// ─── Helpers for public SEO pages: lanes ("/trucks/rajkot-to-delhi") and cities ("/transporters/rajkot"). ───

export const citySlug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");

export const laneSlug = (from: string, to: string) => `${citySlug(from)}-to-${citySlug(to)}`;

export const laneHref = (from: string, to: string) => `/trucks/${laneSlug(from, to)}`;

export const cityHref = (name: string) => `/transporters/${citySlug(name)}`;

export function cityFromSlug(slug: string): City | undefined {
  return CITIES.find((c) => citySlug(c.name) === slug.toLowerCase());
}

/** "rajkot-to-delhi" → both cities, or null when unknown or the same city. */
export function parseLane(slug: string): { from: City; to: City } | null {
  const parts = slug.toLowerCase().split("-to-");
  if (parts.length !== 2) return null;
  const from = cityFromSlug(parts[0] ?? "");
  const to = cityFromSlug(parts[1] ?? "");
  if (!from || !to || from.name === to.name) return null;
  return { from, to };
}

/** A loaded truck covers about 400 km a day on Indian highways (rough guide for the preview). */
export function transitDays(km: number): string {
  if (km <= 350) return "Same day or next day";
  const days = Math.ceil(km / 420);
  return `${days}–${days + 1} days`;
}

const PRICE_TRUCKS = ["LCV_14FT", "ICV_19FT", "MCV_24FT", "CONT_32FT_MXL"];

/** Indicative price range per common truck size (preview formula; admin sets real rates in M4). */
export function lanePrices(km: number) {
  return VEHICLE_TYPES.filter((v) => PRICE_TRUCKS.includes(v.code)).map((v) => ({
    vehicle: v,
    ...estimateTrip(km, v),
  }));
}

export function laneKm(from: City, to: City) {
  return roadKm(from, to);
}

/** Other lanes worth linking from a lane page: the return trip and popular ones from the same city. */
export function relatedLanes(from: City, to: City): Array<[string, string]> {
  const list: Array<[string, string]> = [[to.name, from.name]];
  for (const c of CITIES) {
    if (list.length >= 7) break;
    if (c.hub && c.name !== from.name && c.name !== to.name) list.push([from.name, c.name]);
  }
  return list;
}

export function carriersIn(city: City) {
  return CARRIERS.filter((c) => c.city === city.name);
}

/** Cities within `km` road distance, nearest first. */
export function nearbyCities(city: City, km = 250) {
  return CITIES.filter((c) => c.name !== city.name)
    .map((c) => ({ city: c, km: roadKm(city, c) }))
    .filter((x) => x.km <= km)
    .sort((a, b) => a.km - b.km);
}

export const POPULAR_LANES = POPULAR_ROUTES.filter(([a, b]) => findCity(a) && findCity(b));

export const POPULAR_CITIES = [
  "Rajkot",
  "Ahmedabad",
  "Surat",
  "Mumbai",
  "Delhi",
  "Ludhiana",
  "Kolkata",
  "Bengaluru",
];
