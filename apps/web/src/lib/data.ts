import type { Carrier, City, VehicleType } from "./types";

// ─── Sample master data for the M0 preview. Replaced by the API in M2–M4. ───

export const CITIES: City[] = [
  { name: "Rajkot", state: "Gujarat", lat: 22.3039, lng: 70.8022, hub: true },
  { name: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714, hub: true },
  { name: "Surat", state: "Gujarat", lat: 21.1702, lng: 72.8311, hub: true },
  { name: "Vadodara", state: "Gujarat", lat: 22.3072, lng: 73.1812 },
  { name: "Morbi", state: "Gujarat", lat: 22.8173, lng: 70.837 },
  { name: "Jamnagar", state: "Gujarat", lat: 22.4707, lng: 70.0577 },
  { name: "Bhavnagar", state: "Gujarat", lat: 21.7645, lng: 72.1519 },
  { name: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777, hub: true },
  { name: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567, hub: true },
  { name: "Nagpur", state: "Maharashtra", lat: 21.1458, lng: 79.0882, hub: true },
  { name: "Delhi", state: "Delhi", lat: 28.7041, lng: 77.1025, hub: true },
  { name: "Gurugram", state: "Haryana", lat: 28.4595, lng: 77.0266 },
  { name: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873, hub: true },
  { name: "Udaipur", state: "Rajasthan", lat: 24.5854, lng: 73.7125 },
  { name: "Indore", state: "Madhya Pradesh", lat: 22.7196, lng: 75.8577, hub: true },
  { name: "Bhopal", state: "Madhya Pradesh", lat: 23.2599, lng: 77.4126 },
  { name: "Dehradun", state: "Uttarakhand", lat: 30.3165, lng: 78.0322 },
  { name: "Haridwar", state: "Uttarakhand", lat: 29.9457, lng: 78.1642 },
  { name: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lng: 80.9462, hub: true },
  { name: "Kanpur", state: "Uttar Pradesh", lat: 26.4499, lng: 80.3319 },
  { name: "Ludhiana", state: "Punjab", lat: 30.901, lng: 75.8573, hub: true },
  { name: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639, hub: true },
  { name: "Patna", state: "Bihar", lat: 25.5941, lng: 85.1376 },
  { name: "Raipur", state: "Chhattisgarh", lat: 21.2514, lng: 81.6296 },
  { name: "Guwahati", state: "Assam", lat: 26.1445, lng: 91.7362, hub: true },
  { name: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.4867, hub: true },
  { name: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946, hub: true },
  { name: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707, hub: true },
  { name: "Kochi", state: "Kerala", lat: 9.9312, lng: 76.2673 },
];

export const VEHICLE_TYPES: VehicleType[] = [
  {
    code: "MINI_7FT",
    name: "Mini truck 7 ft (up to 1 tonne)",
    short: "Mini truck 7 ft",
    capacityKg: 1000,
    perKm: 14,
  },
  {
    code: "LCV_14FT",
    name: "14 ft truck (4 tonnes)",
    short: "14 ft truck",
    capacityKg: 4000,
    perKm: 20,
  },
  {
    code: "LCV_17FT",
    name: "17 ft truck (5 tonnes)",
    short: "17 ft truck",
    capacityKg: 5000,
    perKm: 24,
  },
  {
    code: "ICV_19FT",
    name: "19 ft truck (7 tonnes)",
    short: "19 ft truck",
    capacityKg: 7000,
    perKm: 27,
  },
  {
    code: "ICV_20FT",
    name: "20 ft truck (9 tonnes)",
    short: "20 ft truck",
    capacityKg: 9000,
    perKm: 30,
  },
  {
    code: "MCV_22FT",
    name: "22 ft truck (10 tonnes)",
    short: "22 ft truck",
    capacityKg: 10000,
    perKm: 33,
  },
  {
    code: "MCV_24FT",
    name: "24 ft truck (15 tonnes)",
    short: "24 ft truck",
    capacityKg: 15000,
    perKm: 38,
  },
  {
    code: "CONT_32FT_MXL",
    name: "32 ft container (18 tonnes)",
    short: "32 ft container",
    capacityKg: 18000,
    perKm: 48,
  },
  {
    code: "HCV_10W",
    name: "10-wheeler (19 tonnes)",
    short: "10-wheeler",
    capacityKg: 19000,
    perKm: 50,
  },
  {
    code: "HCV_12W",
    name: "12-wheeler (25 tonnes)",
    short: "12-wheeler",
    capacityKg: 25000,
    perKm: 58,
  },
  {
    code: "TRAILER_40FT",
    name: "40 ft trailer (30 tonnes)",
    short: "40 ft trailer",
    capacityKg: 30000,
    perKm: 70,
  },
];

export const GOODS_CATEGORIES = [
  "Industrial material",
  "Machinery & parts",
  "Ceramic tiles & sanitaryware",
  "Textiles & garments",
  "Food grains & pulses",
  "FMCG & packaged goods",
  "Furniture",
  "Electronics",
  "Building material (cement, steel)",
  "Chemicals (non-hazardous)",
  "Plastic & polymers",
  "Other",
];

export const CARRIERS: Carrier[] = [
  {
    slug: "bharat-roadlines",
    name: "Bharat Roadlines",
    kind: "agency",
    city: "Rajkot",
    since: 2009,
    trucks: 12,
    regularRoutes: 8,
    rating: 4.6,
    reviews: 38,
    replyMinutes: 25,
    replyRatePct: 92,
    completedTrips: 214,
    about:
      "Transport agency in Rajkot transport nagar. Daily trucks to Delhi, Mumbai and Surat. Open and closed body trucks from 14 ft to 32 ft.",
  },
  {
    slug: "highway-star-logistics",
    name: "Highway Star Logistics",
    kind: "agency",
    city: "Ahmedabad",
    since: 2015,
    trucks: 30,
    regularRoutes: 14,
    rating: 4.4,
    reviews: 112,
    replyMinutes: 40,
    replyRatePct: 85,
    completedTrips: 640,
    about: "Full truck loads across North and West India. Containers and multi-axle trucks.",
  },
  {
    slug: "ravi-owner-driver",
    name: "Ravi K.",
    kind: "driver",
    city: "Rajkot",
    since: 2018,
    trucks: 1,
    regularRoutes: 0,
    rating: 4.8,
    reviews: 19,
    replyMinutes: 10,
    replyRatePct: 97,
    completedTrips: 61,
    about:
      "Owner-driver with one 20 ft closed truck. Careful driving, tarpaulin and ropes available.",
  },
  {
    slug: "sagar-freight-carriers",
    name: "Sagar Freight Carriers",
    kind: "agency",
    city: "Mumbai",
    since: 2012,
    trucks: 18,
    regularRoutes: 10,
    rating: 4.5,
    reviews: 64,
    replyMinutes: 30,
    replyRatePct: 88,
    completedTrips: 402,
    about: "Mumbai-based agency. Regular routes to Gujarat, Rajasthan and Delhi NCR.",
  },
  {
    slug: "gurpreet-owner-driver",
    name: "Gurpreet S.",
    kind: "driver",
    city: "Ludhiana",
    since: 2016,
    trucks: 1,
    regularRoutes: 0,
    rating: 4.7,
    reviews: 27,
    replyMinutes: 15,
    replyRatePct: 94,
    completedTrips: 88,
    about: "Owner-driver, 24 ft open truck. Long routes across North and West India.",
  },
  {
    slug: "doon-express-transport",
    name: "Doon Express Transport",
    kind: "agency",
    city: "Dehradun",
    since: 2005,
    trucks: 9,
    regularRoutes: 6,
    rating: 4.3,
    reviews: 21,
    replyMinutes: 55,
    replyRatePct: 79,
    completedTrips: 150,
    about: "Uttarakhand transporter with regular trucks to Delhi NCR, Gujarat and Punjab.",
  },
];

export const POPULAR_ROUTES: Array<[string, string]> = [
  ["Rajkot", "Delhi"],
  ["Surat", "Kolkata"],
  ["Morbi", "Jaipur"],
  ["Ahmedabad", "Bengaluru"],
  ["Mumbai", "Pune"],
  ["Rajkot", "Dehradun"],
  ["Ludhiana", "Mumbai"],
  ["Indore", "Hyderabad"],
];

export function findCity(name: string | undefined | null): City | undefined {
  if (!name) return undefined;
  const key = name.trim().toLowerCase();
  return CITIES.find((c) => c.name.toLowerCase() === key);
}

export function findCarrier(slug: string): Carrier | undefined {
  return CARRIERS.find((c) => c.slug === slug);
}

export function findVehicle(code: string | undefined | null): VehicleType | undefined {
  if (!code) return undefined;
  return VEHICLE_TYPES.find((v) => v.code === code);
}

export function carrierBySlug(slug: string): Carrier {
  const carrier = findCarrier(slug);
  if (!carrier) throw new Error(`Unknown sample carrier: ${slug}`);
  return carrier;
}
