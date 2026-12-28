import { carrierBySlug } from "./data";
import { SAMPLE_BOOKING } from "./mock";
import type { Carrier, Role } from "./types";

// ─── F2 sample bookings. Replaced by the API in M5. ───
// Customer = Patel Ceramics (Morbi). Agency = Bharat Roadlines. Driver = Ravi K.

export const BOOKING_STEPS = [
  { key: "confirmed", label: "Booking confirmed", action: "Confirm booking" },
  { key: "assigned", label: "Truck and driver assigned", action: "Assign truck & driver" },
  { key: "at-pickup", label: "Reached pickup", action: "Reached pickup" },
  { key: "loaded", label: "Goods loaded", action: "Goods loaded" },
  { key: "on-the-way", label: "On the way", action: "Started trip" },
  { key: "reached", label: "Reached destination", action: "Reached destination" },
  { key: "delivered", label: "Delivered", action: "Delivered" },
] as const;

export type StepKey = (typeof BOOKING_STEPS)[number]["key"];
export type BookingStatus = StepKey | "cancelled";

export const STATUS_LABEL: Record<BookingStatus, string> = {
  confirmed: "Waiting for truck",
  assigned: "Truck assigned",
  "at-pickup": "At pickup",
  loaded: "Loaded",
  "on-the-way": "On the way",
  reached: "Reached",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_TONE: Record<BookingStatus, "brand" | "accent" | "success" | "neutral"> = {
  confirmed: "accent",
  assigned: "brand",
  "at-pickup": "brand",
  loaded: "brand",
  "on-the-way": "brand",
  reached: "brand",
  delivered: "success",
  cancelled: "neutral",
};

export type BookingEvent = { at: string; note?: string };

export type Review = { rating: number; tags: string[]; text: string; at: string; reply?: string };

export type Dispute = {
  id: string;
  type: string;
  text: string;
  status: "open" | "review" | "resolved";
  at: string;
};

export type BookingRecord = {
  number: string;
  status: BookingStatus;
  from: string;
  to: string;
  pickupAddress: string;
  dropAddress: string;
  pickupDate: string;
  goods: string;
  description: string;
  weightKg: number;
  packages: number;
  vehicleNumber?: string;
  vehicleLabel?: string;
  driverName?: string;
  driverPhoneMasked?: string;
  customer: string;
  customerPhoneMasked: string;
  carrier: Carrier;
  agreedAmount: number;
  advancePaid: number;
  paymentBasis: string;
  lrNumber?: string;
  ewayBill?: string;
  ewayValidTill?: string;
  events: Partial<Record<StepKey, BookingEvent>>;
  lastUpdate?: string;
  cancel?: { by: "customer" | "transporter"; reason: string; at: string };
  review?: Review;
  podUploaded?: boolean;
  dispute?: Dispute;
  /** Entered by the transporter for an offline customer */
  direct?: boolean;
};

export const PERSONA = {
  customer: "Patel Ceramics",
  agency: "bharat-roadlines",
  driver: "ravi-owner-driver",
} as const;

const s = SAMPLE_BOOKING;

export const BOOKINGS: BookingRecord[] = [
  {
    number: s.number,
    status: "on-the-way",
    from: s.from,
    to: s.to,
    pickupAddress: s.pickupAddress,
    dropAddress: s.dropAddress,
    pickupDate: s.pickupDate,
    goods: s.goods,
    description: s.description,
    weightKg: s.weightKg,
    packages: s.packages,
    vehicleNumber: s.vehicleNumber,
    vehicleLabel: s.vehicle,
    driverName: s.driver,
    driverPhoneMasked: s.driverPhoneMasked,
    customer: s.customer,
    customerPhoneMasked: "+91 98••• ••450",
    carrier: s.carrier,
    agreedAmount: s.agreedAmount,
    advancePaid: s.advancePaid,
    paymentBasis: s.paymentBasis,
    lrNumber: s.lrNumber,
    ewayBill: s.ewayBill,
    ewayValidTill: s.ewayValidTill,
    lastUpdate: "Crossed Ahmedabad",
    events: {
      confirmed: { at: "2026-12-22T11:20:00+05:30", note: "Quote of ₹28,500 accepted" },
      assigned: { at: "2026-12-22T16:05:00+05:30", note: "GJ 03 AB 1234 · Manoj" },
      "at-pickup": { at: "2026-12-23T09:40:00+05:30" },
      loaded: { at: "2026-12-23T12:15:00+05:30", note: "LR BR/2026/2041 created" },
      "on-the-way": { at: "2026-12-23T13:00:00+05:30", note: "Last update: crossed Ahmedabad" },
    },
  },
  {
    number: "TX-2612-000131",
    status: "confirmed",
    from: "Rajkot",
    to: "Mumbai",
    pickupAddress: "Krishna Agro, Bedi Yard, Rajkot 360003",
    dropAddress: "APMC Market, Vashi, Navi Mumbai 400703",
    pickupDate: "2026-12-29",
    goods: "Food grains & pulses",
    description: "Groundnut in 50 kg bags",
    weightKg: 7000,
    packages: 140,
    customer: "Krishna Agro",
    customerPhoneMasked: "+91 99••• ••377",
    carrier: carrierBySlug("bharat-roadlines"),
    agreedAmount: 24000,
    advancePaid: 0,
    paymentBasis: "20% advance at loading, balance at delivery",
    events: { confirmed: { at: "2026-12-22T19:10:00+05:30", note: "Quote of ₹24,000 accepted" } },
  },
  {
    number: "TX-2612-000117",
    status: "delivered",
    from: "Morbi",
    to: "Ahmedabad",
    pickupAddress: "8-A National Highway, Morbi 363642",
    dropAddress: "Patel Ceramics depot, Naroda GIDC, Ahmedabad 382330",
    pickupDate: "2026-12-19",
    goods: "Ceramic tiles & sanitaryware",
    description: "Floor tiles in boxes",
    weightKg: 8000,
    packages: 320,
    vehicleNumber: "GJ01KT4471",
    vehicleLabel: "19 ft open truck",
    driverName: "Bhavesh",
    driverPhoneMasked: "+91 95••• ••612",
    customer: "Patel Ceramics",
    customerPhoneMasked: "+91 98••• ••450",
    carrier: carrierBySlug("highway-star-logistics"),
    agreedAmount: 12500,
    advancePaid: 2500,
    paymentBasis: "Balance paid at delivery",
    lrNumber: "HS/2026/7782",
    podUploaded: true,
    events: {
      confirmed: { at: "2026-12-18T15:00:00+05:30", note: "Quote of ₹12,500 accepted" },
      assigned: { at: "2026-12-18T18:30:00+05:30", note: "GJ 01 KT 4471 · Bhavesh" },
      "at-pickup": { at: "2026-12-19T08:50:00+05:30" },
      loaded: { at: "2026-12-19T11:30:00+05:30", note: "LR HS/2026/7782 created" },
      "on-the-way": { at: "2026-12-19T12:00:00+05:30" },
      reached: { at: "2026-12-19T19:20:00+05:30" },
      delivered: { at: "2026-12-19T21:05:00+05:30", note: "Delivery photo uploaded" },
    },
  },
  {
    number: "TX-2612-000102",
    status: "delivered",
    from: "Rajkot",
    to: "Jaipur",
    pickupAddress: "Om Engineering, Aji GIDC, Rajkot 360003",
    dropAddress: "Sitapura Industrial Area, Jaipur 302022",
    pickupDate: "2026-12-21",
    goods: "Machinery & parts",
    description: "Pump spares in wooden crates",
    weightKg: 12000,
    packages: 30,
    vehicleNumber: "GJ03FG9081",
    vehicleLabel: "24 ft open truck",
    driverName: "Dinesh",
    driverPhoneMasked: "+91 97••• ••905",
    customer: "Om Engineering",
    customerPhoneMasked: "+91 94••• ••188",
    carrier: carrierBySlug("bharat-roadlines"),
    agreedAmount: 30000,
    advancePaid: 6000,
    paymentBasis: "Balance paid at delivery",
    lrNumber: "BR/2026/2033",
    podUploaded: true,
    review: {
      rating: 5,
      tags: ["On time", "Careful with goods"],
      text: "Third time booking with them. Always reliable.",
      at: "2026-12-23",
      reply: "Thank you, sir. Happy to serve again.",
    },
    events: {
      confirmed: { at: "2026-12-20T12:00:00+05:30", note: "Quote of ₹30,000 accepted" },
      assigned: { at: "2026-12-20T17:00:00+05:30", note: "GJ 03 FG 9081 · Dinesh" },
      "at-pickup": { at: "2026-12-21T08:30:00+05:30" },
      loaded: { at: "2026-12-21T11:00:00+05:30", note: "LR BR/2026/2033 created" },
      "on-the-way": { at: "2026-12-21T11:30:00+05:30" },
      reached: { at: "2026-12-22T18:40:00+05:30" },
      delivered: { at: "2026-12-22T20:10:00+05:30", note: "Delivery photo uploaded" },
    },
  },
  {
    number: "TX-2612-000095",
    status: "cancelled",
    from: "Morbi",
    to: "Delhi",
    pickupAddress: "8-A National Highway, Morbi 363642",
    dropAddress: "Kirti Nagar Timber Market, Delhi 110015",
    pickupDate: "2026-12-18",
    goods: "Ceramic tiles & sanitaryware",
    description: "Wash basins in cartons",
    weightKg: 6000,
    packages: 210,
    customer: "Patel Ceramics",
    customerPhoneMasked: "+91 98••• ••450",
    carrier: carrierBySlug("sagar-freight-carriers"),
    agreedAmount: 36000,
    advancePaid: 0,
    paymentBasis: "Balance at delivery",
    cancel: {
      by: "transporter",
      reason: "Truck broke down before pickup",
      at: "2026-12-17T20:15:00+05:30",
    },
    events: { confirmed: { at: "2026-12-16T13:30:00+05:30", note: "Quote of ₹36,000 accepted" } },
  },
  {
    number: "TX-2612-000146",
    status: "assigned",
    from: "Delhi",
    to: "Rajkot",
    pickupAddress: "Northern Appliances, Plot 22, Okhla Phase 2, Delhi 110020",
    dropAddress: "Shapar Veraval Industrial Area, Rajkot 360024",
    pickupDate: "2026-12-26",
    goods: "Electronics",
    description: "Cooler parts in cartons",
    weightKg: 7500,
    packages: 180,
    vehicleNumber: "GJ03CD5678",
    vehicleLabel: "20 ft closed truck",
    driverName: "Ravi K.",
    driverPhoneMasked: "+91 98••• ••775",
    customer: "Northern Appliances",
    customerPhoneMasked: "+91 98••• ••902",
    carrier: carrierBySlug("ravi-owner-driver"),
    agreedAmount: 25000,
    advancePaid: 0,
    paymentBasis: "₹5,000 advance at loading, balance at delivery",
    events: {
      confirmed: { at: "2026-12-24T10:15:00+05:30", note: "Quote of ₹25,000 accepted" },
      assigned: { at: "2026-12-24T10:16:00+05:30", note: "Own truck GJ 03 CD 5678" },
    },
  },
  {
    number: "TX-2612-000108",
    status: "delivered",
    from: "Rajkot",
    to: "Delhi",
    pickupAddress: "Sai Steel Traders, Lodhika GIDC, Rajkot 360021",
    dropAddress: "Mundka Industrial Area, Delhi 110041",
    pickupDate: "2026-12-19",
    goods: "Building material (cement, steel)",
    description: "TMT bars in bundles",
    weightKg: 9000,
    packages: 45,
    vehicleNumber: "GJ03CD5678",
    vehicleLabel: "20 ft closed truck",
    driverName: "Ravi K.",
    driverPhoneMasked: "+91 98••• ••775",
    customer: "Sai Steel Traders",
    customerPhoneMasked: "+91 96••• ••230",
    carrier: carrierBySlug("ravi-owner-driver"),
    agreedAmount: 38000,
    advancePaid: 8000,
    paymentBasis: "Balance paid at delivery",
    lrNumber: "RK/2026/0061",
    podUploaded: true,
    review: {
      rating: 5,
      tags: ["On time", "Polite"],
      text: "Good driver, reached a day early.",
      at: "2026-12-22",
    },
    events: {
      confirmed: { at: "2026-12-18T14:00:00+05:30", note: "Quote of ₹38,000 accepted" },
      assigned: { at: "2026-12-18T14:01:00+05:30", note: "Own truck GJ 03 CD 5678" },
      "at-pickup": { at: "2026-12-19T08:00:00+05:30" },
      loaded: { at: "2026-12-19T10:30:00+05:30", note: "LR RK/2026/0061 created" },
      "on-the-way": { at: "2026-12-19T11:00:00+05:30" },
      reached: { at: "2026-12-21T09:00:00+05:30" },
      delivered: { at: "2026-12-21T10:20:00+05:30", note: "Delivery photo uploaded" },
    },
  },
];

export function findBooking(number: string) {
  return BOOKINGS.find((b) => b.number === number);
}

/** Which preview roles can open a booking (customer side or transporter side). */
export function rolesForBooking(b: BookingRecord): Role[] {
  const roles: Role[] = [];
  if (b.customer === PERSONA.customer) roles.push("customer");
  if (b.carrier.slug === PERSONA.agency) roles.push("agency");
  if (b.carrier.slug === PERSONA.driver) roles.push("driver");
  return roles;
}

export function bookingsFor(role: Role) {
  return BOOKINGS.filter((b) => rolesForBooking(b).includes(role));
}

export function stepIndex(status: BookingStatus): number {
  return BOOKING_STEPS.findIndex((st) => st.key === status);
}

/** The next step a transporter can mark, or null when finished/cancelled. */
export function nextStep(status: BookingStatus) {
  if (status === "cancelled" || status === "delivered") return null;
  return BOOKING_STEPS[stepIndex(status) + 1] ?? null;
}

/** Customer may cancel until the truck reaches pickup. Transporter until goods are loaded. */
export function canCancel(status: BookingStatus, side: "customer" | "transporter") {
  const i = stepIndex(status);
  if (i < 0) return false;
  return side === "customer" ? i <= stepIndex("assigned") : i <= stepIndex("at-pickup");
}

export const ACTIVE_TRIP_NUMBER = "TX-2612-000146";
