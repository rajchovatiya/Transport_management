import { carrierBySlug } from "./data";
import type { Carrier } from "./types";

// ─── Sample records for the M0 design preview. Replaced by API data in M3–M5. ───

export type Quote = {
  id: string;
  carrier: Carrier;
  amount: number;
  loadingIncluded: boolean;
  unloadingIncluded: boolean;
  tollIncluded: boolean;
  gstIncluded: boolean;
  advancePct: number;
  transitDays: number;
  validTill: string;
  note: string;
};

export const SAMPLE_LOAD = {
  id: "LD-1042",
  from: "Morbi",
  to: "Jaipur",
  pickupAddress: "Lakhdhirpur Road, Morbi 363642",
  dropAddress: "VKI Area, Jaipur 302013",
  goods: "Ceramic tiles & sanitaryware",
  description: "Floor tiles in boxes, on pallets",
  weightKg: 12000,
  vehicle: "24 ft truck (15 tonnes)",
  body: "Closed",
  pickupDate: "2026-12-30",
  budget: 32000,
  postedAgo: "Yesterday",
  views: 46,
  quotes: [
    {
      id: "q-1",
      carrier: carrierBySlug("bharat-roadlines"),
      amount: 31500,
      loadingIncluded: true,
      unloadingIncluded: false,
      tollIncluded: true,
      gstIncluded: false,
      advancePct: 20,
      transitDays: 2,
      validTill: "2026-12-26T18:00:00+05:30",
      note: "Closed body. Tiles will be loaded carefully with wooden planks.",
    },
    {
      id: "q-2",
      carrier: carrierBySlug("highway-star-logistics"),
      amount: 29800,
      loadingIncluded: false,
      unloadingIncluded: false,
      tollIncluded: false,
      gstIncluded: false,
      advancePct: 30,
      transitDays: 3,
      validTill: "2026-12-25T20:00:00+05:30",
      note: "Truck available from 29 Dec evening.",
    },
    {
      id: "q-3",
      carrier: carrierBySlug("sagar-freight-carriers"),
      amount: 33000,
      loadingIncluded: true,
      unloadingIncluded: true,
      tollIncluded: true,
      gstIncluded: true,
      advancePct: 10,
      transitDays: 2,
      validTill: "2026-12-27T12:00:00+05:30",
      note: "All inclusive price. No extra charges.",
    },
  ] satisfies Quote[],
};

export type BookingStep = {
  label: string;
  at?: string;
  note?: string;
  state: "done" | "current" | "todo";
};

export const SAMPLE_BOOKING = {
  number: "TX-2612-000123",
  statusLabel: "On the way",
  from: "Morbi",
  to: "Pune",
  pickupAddress: "8-A National Highway, Morbi 363642",
  dropAddress: "Gate 3, Chakan MIDC, Pune 410501",
  pickupDate: "2026-12-23",
  goods: "Ceramic tiles & sanitaryware",
  description: "Wall tiles in boxes, on pallets",
  weightKg: 9000,
  packages: 24,
  vehicleNumber: "GJ03AB1234",
  vehicle: "20 ft closed truck",
  driver: "Manoj",
  driverPhoneMasked: "+91 97••• ••118",
  customer: "Patel Ceramics",
  carrier: carrierBySlug("bharat-roadlines"),
  agreedAmount: 28500,
  advancePaid: 8000,
  paymentBasis: "To pay (balance at delivery)",
  lrNumber: "BR/2026/2041",
  ewayBill: "3410 5528 9012",
  ewayValidTill: "2026-12-27",
  steps: [
    {
      label: "Booking confirmed",
      at: "2026-12-22T11:20:00+05:30",
      note: "Quote of ₹28,500 accepted",
      state: "done",
    },
    {
      label: "Truck and driver assigned",
      at: "2026-12-22T16:05:00+05:30",
      note: "GJ 03 AB 1234 · Manoj",
      state: "done",
    },
    { label: "Reached pickup", at: "2026-12-23T09:40:00+05:30", state: "done" },
    {
      label: "Goods loaded",
      at: "2026-12-23T12:15:00+05:30",
      note: "LR BR/2026/2041 created",
      state: "done",
    },
    {
      label: "On the way",
      at: "2026-12-23T13:00:00+05:30",
      note: "Last update: crossed Ahmedabad",
      state: "current",
    },
    { label: "Reached destination", state: "todo" },
    {
      label: "Delivered",
      note: "Driver uploads photo of signed LR (proof of delivery)",
      state: "todo",
    },
  ] satisfies BookingStep[],
};

export type ChatMessage = {
  id: string;
  from: "customer" | "carrier" | "system";
  text?: string;
  at: string;
  quote?: { amount: number; includes: string[]; transitDays: number; validTill: string };
};

export type Enquiry = {
  id: string;
  customer: string;
  carrier: Carrier;
  from: string;
  to: string;
  date: string;
  weightKg: number;
  vehicle: string;
  goods: string;
  status: "New" | "Replied" | "Quote sent" | "Booked";
  unread: number;
  lastAt: string;
  messages: ChatMessage[];
};

const bharat = carrierBySlug("bharat-roadlines");

export const SAMPLE_ENQUIRIES: Enquiry[] = [
  {
    id: "ENQ-2612-0418",
    customer: "Patel Ceramics",
    carrier: bharat,
    from: "Morbi",
    to: "Jaipur",
    date: "2026-12-30",
    weightKg: 12000,
    vehicle: "24 ft closed",
    goods: "Ceramic tiles",
    status: "Quote sent",
    unread: 1,
    lastAt: "2026-12-24T10:42:00+05:30",
    messages: [
      {
        id: "m1",
        from: "customer",
        at: "2026-12-24T09:05:00+05:30",
        text: "Need a 24 ft closed truck for tiles, 12 tonnes. Loading at Morbi on 30 Dec.",
      },
      {
        id: "m2",
        from: "carrier",
        at: "2026-12-24T09:21:00+05:30",
        text: "Yes, truck available. Are the boxes on pallets?",
      },
      {
        id: "m3",
        from: "customer",
        at: "2026-12-24T09:30:00+05:30",
        text: "Yes, on pallets. What is your best price?",
      },
      {
        id: "m4",
        from: "carrier",
        at: "2026-12-24T09:48:00+05:30",
        quote: {
          amount: 31500,
          includes: ["Loading", "Toll"],
          transitDays: 2,
          validTill: "2026-12-26T18:00:00+05:30",
        },
      },
      {
        id: "m5",
        from: "customer",
        at: "2026-12-24T10:42:00+05:30",
        text: "Can you do ₹30,000? Then I will confirm today.",
      },
    ],
  },
  {
    id: "ENQ-2612-0421",
    customer: "Mehta Textiles",
    carrier: bharat,
    from: "Surat",
    to: "Kolkata",
    date: "2027-01-02",
    weightKg: 9000,
    vehicle: "32 ft container",
    goods: "Textiles & garments",
    status: "New",
    unread: 2,
    lastAt: "2026-12-24T11:05:00+05:30",
    messages: [
      {
        id: "m1",
        from: "customer",
        at: "2026-12-24T11:02:00+05:30",
        text: "Hello, do you have a 32 ft container for Kolkata on 2 Jan?",
      },
      {
        id: "m2",
        from: "customer",
        at: "2026-12-24T11:05:00+05:30",
        text: "Goods are saree bundles, 9 tonnes.",
      },
    ],
  },
  {
    id: "ENQ-2612-0399",
    customer: "Arjun Industries",
    carrier: bharat,
    from: "Rajkot",
    to: "Dehradun",
    date: "2026-12-28",
    weightKg: 2000,
    vehicle: "14 ft open",
    goods: "Industrial material",
    status: "Replied",
    unread: 0,
    lastAt: "2026-12-23T17:30:00+05:30",
    messages: [
      {
        id: "m1",
        from: "customer",
        at: "2026-12-23T16:50:00+05:30",
        text: "2,000 kg industrial material to Dehradun. Can your Delhi truck go till Dehradun?",
      },
      {
        id: "m2",
        from: "carrier",
        at: "2026-12-23T17:30:00+05:30",
        text: "Yes, our truck leaves on 28 Dec for Delhi. We can go to Dehradun. I will send the price in the evening.",
      },
    ],
  },
  {
    id: "ENQ-2612-0377",
    customer: "Krishna Agro",
    carrier: bharat,
    from: "Rajkot",
    to: "Mumbai",
    date: "2026-12-29",
    weightKg: 7000,
    vehicle: "19 ft open",
    goods: "Food grains & pulses",
    status: "Booked",
    unread: 0,
    lastAt: "2026-12-22T19:10:00+05:30",
    messages: [
      {
        id: "m1",
        from: "customer",
        at: "2026-12-22T18:00:00+05:30",
        text: "7 tonnes groundnut bags to Mumbai, 29 Dec.",
      },
      {
        id: "m2",
        from: "carrier",
        at: "2026-12-22T18:20:00+05:30",
        quote: {
          amount: 24000,
          includes: ["Loading", "Unloading", "Toll"],
          transitDays: 1,
          validTill: "2026-12-23T18:00:00+05:30",
        },
      },
      {
        id: "m3",
        from: "system",
        at: "2026-12-22T19:10:00+05:30",
        text: "Quote accepted. Booking TX-2612-000131 created.",
      },
    ],
  },
];

export const AGENCY_STATS = {
  newEnquiries: 6,
  liveTrucks: 9,
  regularRoutes: 8,
  replyRatePct: 92,
  bookingsThisMonth: 14,
  profileViews: 318,
};

export const FLEET_STATUS = [
  { label: "Free now", count: 7, tone: "success" as const },
  { label: "On a trip", count: 4, tone: "brand" as const },
  { label: "In repair", count: 1, tone: "warning" as const },
];

export const MATCHING_LOADS = [
  {
    id: "LD-1051",
    from: "Rajkot",
    to: "Ahmedabad",
    weightKg: 8000,
    date: "2026-12-26",
    goods: "Machinery & parts",
    vehicle: "20 ft open",
    customer: "Om Engineering",
  },
  {
    id: "LD-1048",
    from: "Rajkot",
    to: "Delhi",
    weightKg: 15000,
    date: "2026-12-27",
    goods: "Building material",
    vehicle: "24 ft open",
    customer: "Sai Steel Traders",
  },
  {
    id: "LD-1044",
    from: "Jamnagar",
    to: "Surat",
    weightKg: 6000,
    date: "2026-12-28",
    goods: "Plastic & polymers",
    vehicle: "19 ft closed",
    customer: "Halar Polymers",
  },
];

export const DRIVER_POST = {
  vehicleNumber: "GJ03CD5678",
  vehicle: "20 ft closed truck",
  from: "Delhi",
  to: "Rajkot",
  availableFrom: "2026-12-26",
  availableTo: "2026-12-28",
  expectedRate: 25000,
  postedAgo: "3 hours ago",
  views: 14,
  enquiries: 2,
};

export const LOADS_NEAR_DRIVER = [
  {
    id: "LD-1060",
    from: "Delhi",
    to: "Ahmedabad",
    weightKg: 8000,
    date: "2026-12-26",
    goods: "FMCG & packaged goods",
    budget: 27000,
    onWayHome: true,
  },
  {
    id: "LD-1061",
    from: "Gurugram",
    to: "Rajkot",
    weightKg: 6000,
    date: "2026-12-27",
    goods: "Electronics",
    budget: 26000,
    onWayHome: true,
  },
  {
    id: "LD-1058",
    from: "Delhi",
    to: "Jaipur",
    weightKg: 5000,
    date: "2026-12-26",
    goods: "Furniture",
    budget: 11000,
    onWayHome: false,
  },
];
