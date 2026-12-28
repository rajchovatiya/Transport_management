import { CITIES, findCity } from "./data";
import { roadKm } from "./search";
import type { BodyType, City, Role } from "./types";

// ─── F1 sample data: transporter tools. Replaced by the API in M2–M5. ───
// Agency = Bharat Roadlines (Rajkot). Independent driver = Ravi K. (home Rajkot, now in Delhi).

/** The sample world's "today". Fixed so the preview always reads the same. */
export const SAMPLE_TODAY = "2026-12-24";

export type VehicleStatus = "free" | "trip" | "repair";

export type FleetVehicle = {
  id: string;
  number: string;
  typeCode: string;
  body: BodyType;
  ownership: "Owned" | "Attached";
  ownerName?: string;
  status: VehicleStatus;
  location: string;
  driverId?: string;
  tripsThisMonth: number;
};

export type FleetDriver = {
  id: string;
  name: string;
  phoneMasked: string;
  vehicleId?: string;
  app: "joined" | "invited";
  tripsDone: number;
  since: string;
};

export type TeamRole = "Owner" | "Manager" | "Staff" | "Driver";

export type TeamMember = {
  id: string;
  name: string;
  phoneMasked: string;
  role: TeamRole;
  lastActive: string;
  isYou?: boolean;
};

export type TeamInvite = {
  id: string;
  phoneMasked: string;
  role: TeamRole;
  sent: string;
  token?: string;
};

export type PostStatus = "live" | "booked" | "expired" | "hidden";

export type TruckPostRecord = {
  id: string;
  owner: Role;
  vehicleId: string;
  from: string;
  /** "Any city" when the truck is ready to go anywhere */
  to: string;
  via: string[];
  availableFrom: string;
  availableTo: string;
  price?: number;
  maxExtraKm: number;
  status: PostStatus;
  views: number;
  enquiries: number;
  calls: number;
  posted: string;
  /** When the owner last said "still available" */
  confirmed: string;
  needsCheck?: boolean;
};

export type RegularRouteRecord = {
  id: string;
  from: string;
  to: string;
  via: string[];
  typeCode: string;
  body: BodyType;
  days: string[];
  rate?: number;
  maxExtraKm: number;
  active: boolean;
  views30d: number;
  enquiries30d: number;
};

export type RateRow = {
  id: string;
  from: string;
  to: string;
  typeCode: string;
  rate: number;
  per: "trip" | "tonne";
};

export type RateCard = {
  id: string;
  name: string;
  validTill: string;
  showInSearch: boolean;
  updated: string;
  rows: RateRow[];
};

export type BoardLoad = {
  id: string;
  customer: string;
  from: string;
  to: string;
  date: string;
  weightKg: number;
  goods: string;
  typeCode?: string;
  body: BodyType | "Any";
  budget?: number;
  posted: string;
  quotes: number;
};

// ─── Fleet (Bharat Roadlines: 12 trucks = 7 free, 4 on trip, 1 in repair) ───

export const VEHICLES: FleetVehicle[] = [
  {
    id: "v-01",
    number: "GJ03AB1234",
    typeCode: "ICV_20FT",
    body: "Closed",
    ownership: "Owned",
    status: "trip",
    location: "Near Vadodara",
    driverId: "d-01",
    tripsThisMonth: 4,
  },
  {
    id: "v-02",
    number: "GJ03BV4521",
    typeCode: "MCV_24FT",
    body: "Open",
    ownership: "Owned",
    status: "free",
    location: "Rajkot",
    driverId: "d-02",
    tripsThisMonth: 3,
  },
  {
    id: "v-03",
    number: "GJ03CW7810",
    typeCode: "ICV_20FT",
    body: "Closed",
    ownership: "Owned",
    status: "free",
    location: "Rajkot",
    driverId: "d-03",
    tripsThisMonth: 5,
  },
  {
    id: "v-04",
    number: "GJ03DX2209",
    typeCode: "CONT_32FT_MXL",
    body: "Container",
    ownership: "Owned",
    status: "free",
    location: "Rajkot",
    driverId: "d-04",
    tripsThisMonth: 2,
  },
  {
    id: "v-05",
    number: "GJ03EF6634",
    typeCode: "ICV_19FT",
    body: "Open",
    ownership: "Owned",
    status: "free",
    location: "Rajkot",
    driverId: "d-05",
    tripsThisMonth: 6,
  },
  {
    id: "v-06",
    number: "GJ03FG9081",
    typeCode: "MCV_24FT",
    body: "Open",
    ownership: "Owned",
    status: "trip",
    location: "Near Jaipur",
    driverId: "d-06",
    tripsThisMonth: 3,
  },
  {
    id: "v-07",
    number: "GJ10HK3357",
    typeCode: "HCV_10W",
    body: "Open",
    ownership: "Attached",
    ownerName: "Kanji Bhai",
    status: "free",
    location: "Rajkot",
    driverId: "d-07",
    tripsThisMonth: 2,
  },
  {
    id: "v-08",
    number: "GJ03JL4410",
    typeCode: "LCV_14FT",
    body: "Open",
    ownership: "Owned",
    status: "free",
    location: "Jamnagar",
    tripsThisMonth: 7,
  },
  {
    id: "v-09",
    number: "GJ03KM5528",
    typeCode: "ICV_20FT",
    body: "Closed",
    ownership: "Owned",
    status: "trip",
    location: "Delhi",
    driverId: "d-08",
    tripsThisMonth: 3,
  },
  {
    id: "v-10",
    number: "GJ01NP7765",
    typeCode: "MCV_22FT",
    body: "Closed",
    ownership: "Attached",
    ownerName: "Ramesh Patel",
    status: "free",
    location: "Rajkot",
    tripsThisMonth: 1,
  },
  {
    id: "v-11",
    number: "GJ03QR8892",
    typeCode: "HCV_12W",
    body: "Open",
    ownership: "Owned",
    status: "trip",
    location: "Near Indore",
    tripsThisMonth: 2,
  },
  {
    id: "v-12",
    number: "GJ03ST1146",
    typeCode: "ICV_19FT",
    body: "Closed",
    ownership: "Owned",
    status: "repair",
    location: "Rajkot (garage)",
    tripsThisMonth: 0,
  },
  // Independent driver's own truck
  {
    id: "v-ravi",
    number: "GJ03CD5678",
    typeCode: "ICV_20FT",
    body: "Closed",
    ownership: "Owned",
    status: "free",
    location: "Delhi",
    tripsThisMonth: 3,
  },
];

export const AGENCY_VEHICLES = VEHICLES.filter((v) => v.id !== "v-ravi");

export const DRIVERS: FleetDriver[] = [
  {
    id: "d-01",
    name: "Manoj",
    phoneMasked: "+91 97••• ••118",
    vehicleId: "v-01",
    app: "joined",
    tripsDone: 86,
    since: "2019",
  },
  {
    id: "d-02",
    name: "Suresh",
    phoneMasked: "+91 98••• ••402",
    vehicleId: "v-02",
    app: "joined",
    tripsDone: 120,
    since: "2016",
  },
  {
    id: "d-03",
    name: "Ramesh",
    phoneMasked: "+91 99••• ••731",
    vehicleId: "v-03",
    app: "joined",
    tripsDone: 64,
    since: "2021",
  },
  {
    id: "d-04",
    name: "Imran",
    phoneMasked: "+91 94••• ••256",
    vehicleId: "v-04",
    app: "invited",
    tripsDone: 41,
    since: "2022",
  },
  {
    id: "d-05",
    name: "Harpal",
    phoneMasked: "+91 98••• ••689",
    vehicleId: "v-05",
    app: "joined",
    tripsDone: 152,
    since: "2014",
  },
  {
    id: "d-06",
    name: "Dinesh",
    phoneMasked: "+91 97••• ••905",
    vehicleId: "v-06",
    app: "joined",
    tripsDone: 73,
    since: "2020",
  },
  {
    id: "d-07",
    name: "Vijay",
    phoneMasked: "+91 63••• ••514",
    vehicleId: "v-07",
    app: "invited",
    tripsDone: 12,
    since: "2026",
  },
  {
    id: "d-08",
    name: "Kishan",
    phoneMasked: "+91 70••• ••327",
    vehicleId: "v-09",
    app: "joined",
    tripsDone: 58,
    since: "2021",
  },
  {
    id: "d-09",
    name: "Ajay",
    phoneMasked: "+91 96••• ••840",
    app: "joined",
    tripsDone: 9,
    since: "2026",
  },
];

export const TEAM: TeamMember[] = [
  {
    id: "u-01",
    name: "Vikram",
    phoneMasked: "+91 98••• ••001",
    role: "Owner",
    lastActive: "Now",
    isYou: true,
  },
  {
    id: "u-02",
    name: "Nilesh",
    phoneMasked: "+91 99••• ••212",
    role: "Manager",
    lastActive: "1 hour ago",
  },
  {
    id: "u-03",
    name: "Pooja",
    phoneMasked: "+91 97••• ••546",
    role: "Staff",
    lastActive: "Yesterday",
  },
];

export const TEAM_INVITES: TeamInvite[] = [
  {
    id: "i-01",
    phoneMasked: "+91 93••• ••118",
    role: "Staff",
    sent: "2 days ago",
    token: "TEAM-8K2P",
  },
];

export const ROLE_INFO: Record<TeamRole, { summary: string; can: string[] }> = {
  Owner: {
    summary: "Full control of the business account.",
    can: [
      "Everything a manager can do",
      "Change the business profile",
      "Add or remove team members",
    ],
  },
  Manager: {
    summary: "Runs daily work and manages the fleet.",
    can: ["Add and edit trucks and drivers", "Set rates and routes", "Accept bookings"],
  },
  Staff: {
    summary: "Booking desk: posts trucks and replies to customers.",
    can: ["Post trucks and routes", "Reply to enquiries and send quotes", "Update bookings"],
  },
  Driver: {
    summary: "Sees only their own trips.",
    can: ["See assigned trips", "Update trip status", "Upload delivery photo"],
  },
};

// ─── Truck posts ───

export const TRUCK_POSTS: TruckPostRecord[] = [
  {
    id: "TP-3102",
    owner: "agency",
    vehicleId: "v-02",
    from: "Rajkot",
    to: "Delhi",
    via: ["Ahmedabad", "Udaipur", "Jaipur"],
    availableFrom: "2026-12-26",
    availableTo: "2026-12-27",
    price: 42000,
    maxExtraKm: 250,
    status: "live",
    views: 64,
    enquiries: 3,
    calls: 5,
    posted: "Today, 9:10 am",
    confirmed: "Today, 9:10 am",
  },
  {
    id: "TP-3103",
    owner: "agency",
    vehicleId: "v-03",
    from: "Rajkot",
    to: "Mumbai",
    via: ["Ahmedabad", "Surat"],
    availableFrom: "2026-12-25",
    availableTo: "2026-12-26",
    price: 24000,
    maxExtraKm: 100,
    status: "live",
    views: 41,
    enquiries: 2,
    calls: 3,
    posted: "Yesterday",
    confirmed: "Yesterday, 6:30 pm",
  },
  {
    id: "TP-3104",
    owner: "agency",
    vehicleId: "v-04",
    from: "Rajkot",
    to: "Any city",
    via: [],
    availableFrom: "2026-12-25",
    availableTo: "2026-12-29",
    maxExtraKm: 0,
    status: "live",
    views: 37,
    enquiries: 1,
    calls: 2,
    posted: "2 days ago",
    confirmed: "2 days ago",
    needsCheck: true,
  },
  {
    id: "TP-3105",
    owner: "agency",
    vehicleId: "v-05",
    from: "Rajkot",
    to: "Surat",
    via: ["Ahmedabad", "Vadodara"],
    availableFrom: "2026-12-25",
    availableTo: "2026-12-25",
    price: 14000,
    maxExtraKm: 50,
    status: "live",
    views: 22,
    enquiries: 1,
    calls: 1,
    posted: "Today, 8:00 am",
    confirmed: "Today, 8:00 am",
  },
  {
    id: "TP-3106",
    owner: "agency",
    vehicleId: "v-09",
    from: "Delhi",
    to: "Rajkot",
    via: ["Jaipur", "Udaipur", "Ahmedabad"],
    availableFrom: "2026-12-26",
    availableTo: "2026-12-28",
    price: 36000,
    maxExtraKm: 150,
    status: "live",
    views: 29,
    enquiries: 2,
    calls: 2,
    posted: "Yesterday",
    confirmed: "Yesterday, 8:15 pm",
  },
  {
    id: "TP-3107",
    owner: "agency",
    vehicleId: "v-07",
    from: "Rajkot",
    to: "Kolkata",
    via: ["Indore", "Raipur"],
    availableFrom: "2026-12-27",
    availableTo: "2026-12-29",
    price: 98000,
    maxExtraKm: 200,
    status: "live",
    views: 18,
    enquiries: 0,
    calls: 1,
    posted: "3 days ago",
    confirmed: "3 days ago",
    needsCheck: true,
  },
  {
    id: "TP-3108",
    owner: "agency",
    vehicleId: "v-10",
    from: "Rajkot",
    to: "Bengaluru",
    via: ["Pune"],
    availableFrom: "2026-12-26",
    availableTo: "2026-12-30",
    price: 72000,
    maxExtraKm: 100,
    status: "live",
    views: 15,
    enquiries: 1,
    calls: 0,
    posted: "Yesterday",
    confirmed: "Yesterday, 11:00 am",
  },
  {
    id: "TP-3109",
    owner: "agency",
    vehicleId: "v-08",
    from: "Jamnagar",
    to: "Ahmedabad",
    via: ["Rajkot"],
    availableFrom: "2026-12-25",
    availableTo: "2026-12-26",
    price: 9000,
    maxExtraKm: 50,
    status: "live",
    views: 12,
    enquiries: 0,
    calls: 1,
    posted: "Today, 7:40 am",
    confirmed: "Today, 7:40 am",
  },
  {
    id: "TP-3110",
    owner: "agency",
    vehicleId: "v-01",
    from: "Pune",
    to: "Rajkot",
    via: ["Mumbai", "Surat"],
    availableFrom: "2026-12-27",
    availableTo: "2026-12-28",
    price: 26000,
    maxExtraKm: 100,
    status: "live",
    views: 9,
    enquiries: 0,
    calls: 0,
    posted: "Today, 10:05 am",
    confirmed: "Today, 10:05 am",
  },
  {
    id: "TP-3090",
    owner: "agency",
    vehicleId: "v-06",
    from: "Rajkot",
    to: "Jaipur",
    via: ["Udaipur"],
    availableFrom: "2026-12-21",
    availableTo: "2026-12-22",
    price: 30000,
    maxExtraKm: 100,
    status: "booked",
    views: 52,
    enquiries: 4,
    calls: 6,
    posted: "20 Dec",
    confirmed: "21 Dec",
  },
  {
    id: "TP-3081",
    owner: "agency",
    vehicleId: "v-11",
    from: "Rajkot",
    to: "Indore",
    via: ["Vadodara"],
    availableFrom: "2026-12-20",
    availableTo: "2026-12-21",
    price: 38000,
    maxExtraKm: 100,
    status: "booked",
    views: 33,
    enquiries: 2,
    calls: 3,
    posted: "19 Dec",
    confirmed: "20 Dec",
  },
  {
    id: "TP-3077",
    owner: "agency",
    vehicleId: "v-03",
    from: "Rajkot",
    to: "Hyderabad",
    via: [],
    availableFrom: "2026-12-18",
    availableTo: "2026-12-20",
    price: 64000,
    maxExtraKm: 100,
    status: "expired",
    views: 21,
    enquiries: 0,
    calls: 1,
    posted: "17 Dec",
    confirmed: "17 Dec",
  },
  {
    id: "TP-3071",
    owner: "agency",
    vehicleId: "v-12",
    from: "Ahmedabad",
    to: "Rajkot",
    via: [],
    availableFrom: "2026-12-16",
    availableTo: "2026-12-17",
    price: 9500,
    maxExtraKm: 0,
    status: "hidden",
    views: 8,
    enquiries: 0,
    calls: 0,
    posted: "15 Dec",
    confirmed: "15 Dec",
  },
  // Independent driver (Ravi K.)
  {
    id: "TP-3120",
    owner: "driver",
    vehicleId: "v-ravi",
    from: "Delhi",
    to: "Rajkot",
    via: ["Jaipur", "Udaipur", "Ahmedabad"],
    availableFrom: "2026-12-26",
    availableTo: "2026-12-28",
    price: 25000,
    maxExtraKm: 100,
    status: "live",
    views: 14,
    enquiries: 2,
    calls: 1,
    posted: "Today, 9:00 am",
    confirmed: "Today, 9:00 am",
  },
  {
    id: "TP-3099",
    owner: "driver",
    vehicleId: "v-ravi",
    from: "Rajkot",
    to: "Delhi",
    via: ["Ahmedabad", "Jaipur"],
    availableFrom: "2026-12-19",
    availableTo: "2026-12-20",
    price: 38000,
    maxExtraKm: 100,
    status: "booked",
    views: 31,
    enquiries: 3,
    calls: 4,
    posted: "18 Dec",
    confirmed: "19 Dec",
  },
  {
    id: "TP-3084",
    owner: "driver",
    vehicleId: "v-ravi",
    from: "Rajkot",
    to: "Ahmedabad",
    via: [],
    availableFrom: "2026-12-14",
    availableTo: "2026-12-15",
    price: 8000,
    maxExtraKm: 50,
    status: "expired",
    views: 11,
    enquiries: 0,
    calls: 1,
    posted: "13 Dec",
    confirmed: "13 Dec",
  },
];

// ─── Regular routes (Bharat Roadlines runs 8) ───

export const REGULAR_ROUTES: RegularRouteRecord[] = [
  {
    id: "r-01",
    from: "Rajkot",
    to: "Delhi",
    via: ["Ahmedabad", "Jaipur"],
    typeCode: "MCV_24FT",
    body: "Open",
    days: ["Mon", "Thu"],
    rate: 42000,
    maxExtraKm: 250,
    active: true,
    views30d: 412,
    enquiries30d: 18,
  },
  {
    id: "r-02",
    from: "Rajkot",
    to: "Mumbai",
    via: ["Surat"],
    typeCode: "ICV_20FT",
    body: "Closed",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    rate: 24000,
    maxExtraKm: 100,
    active: true,
    views30d: 386,
    enquiries30d: 22,
  },
  {
    id: "r-03",
    from: "Rajkot",
    to: "Surat",
    via: ["Ahmedabad"],
    typeCode: "ICV_19FT",
    body: "Open",
    days: ["Tue", "Fri"],
    rate: 14000,
    maxExtraKm: 50,
    active: true,
    views30d: 201,
    enquiries30d: 9,
  },
  {
    id: "r-04",
    from: "Rajkot",
    to: "Dehradun",
    via: ["Delhi"],
    typeCode: "ICV_20FT",
    body: "Closed",
    days: ["Mon"],
    rate: 48000,
    maxExtraKm: 100,
    active: true,
    views30d: 96,
    enquiries30d: 4,
  },
  {
    id: "r-05",
    from: "Rajkot",
    to: "Pune",
    via: ["Surat", "Mumbai"],
    typeCode: "ICV_20FT",
    body: "Closed",
    days: ["Wed", "Sat"],
    rate: 27000,
    maxExtraKm: 100,
    active: true,
    views30d: 175,
    enquiries30d: 7,
  },
  {
    id: "r-06",
    from: "Rajkot",
    to: "Jaipur",
    via: ["Udaipur"],
    typeCode: "MCV_24FT",
    body: "Open",
    days: ["Thu"],
    rate: 30000,
    maxExtraKm: 150,
    active: true,
    views30d: 133,
    enquiries30d: 6,
  },
  {
    id: "r-07",
    from: "Rajkot",
    to: "Indore",
    via: ["Vadodara"],
    typeCode: "HCV_10W",
    body: "Open",
    days: ["Tue"],
    rate: 38000,
    maxExtraKm: 100,
    active: true,
    views30d: 88,
    enquiries30d: 3,
  },
  {
    id: "r-08",
    from: "Morbi",
    to: "Kolkata",
    via: ["Indore", "Raipur"],
    typeCode: "CONT_32FT_MXL",
    body: "Container",
    days: ["Sat"],
    rate: 105000,
    maxExtraKm: 200,
    active: true,
    views30d: 64,
    enquiries30d: 2,
  },
  {
    id: "r-09",
    from: "Rajkot",
    to: "Hyderabad",
    via: ["Pune"],
    typeCode: "MCV_22FT",
    body: "Closed",
    days: ["Fri"],
    rate: 66000,
    maxExtraKm: 100,
    active: false,
    views30d: 0,
    enquiries30d: 0,
  },
];

// ─── Rate cards ───

let rowId = 0;
const rate = (
  from: string,
  to: string,
  typeCode: string,
  amount: number,
  per: RateRow["per"] = "trip",
): RateRow => ({
  id: `rr-${++rowId}`,
  from,
  to,
  typeCode,
  rate: amount,
  per,
});

export const RATE_CARDS: RateCard[] = [
  {
    id: "rc-01",
    name: "Standard rates 2026–27",
    validTill: "2027-03-31",
    showInSearch: true,
    updated: "3 days ago",
    rows: [
      rate("Rajkot", "Delhi", "ICV_20FT", 38000),
      rate("Rajkot", "Delhi", "MCV_24FT", 42000),
      rate("Rajkot", "Mumbai", "ICV_20FT", 24000),
      rate("Rajkot", "Mumbai", "MCV_24FT", 28000),
      rate("Rajkot", "Surat", "ICV_19FT", 14000),
      rate("Rajkot", "Ahmedabad", "LCV_14FT", 7500),
      rate("Rajkot", "Ahmedabad", "ICV_20FT", 10500),
      rate("Rajkot", "Pune", "ICV_20FT", 27000),
      rate("Rajkot", "Jaipur", "MCV_24FT", 30000),
      rate("Rajkot", "Indore", "HCV_10W", 38000),
      rate("Rajkot", "Dehradun", "ICV_20FT", 48000),
      rate("Rajkot", "Bengaluru", "MCV_22FT", 72000),
    ],
  },
  {
    id: "rc-02",
    name: "Heavy loads per tonne",
    validTill: "2027-01-31",
    showInSearch: false,
    updated: "2 weeks ago",
    rows: [
      rate("Rajkot", "Delhi", "HCV_12W", 1900, "tonne"),
      rate("Rajkot", "Kolkata", "HCV_12W", 3600, "tonne"),
      rate("Morbi", "Kolkata", "TRAILER_40FT", 3300, "tonne"),
      rate("Rajkot", "Chennai", "HCV_12W", 3400, "tonne"),
    ],
  },
];

// ─── Load board (loads posted by customers) ───

export const LOAD_BOARD: BoardLoad[] = [
  {
    id: "LD-1051",
    customer: "Om Engineering",
    from: "Rajkot",
    to: "Ahmedabad",
    date: "2026-12-26",
    weightKg: 8000,
    goods: "Machinery & parts",
    typeCode: "ICV_20FT",
    body: "Open",
    budget: 11000,
    posted: "1 hour ago",
    quotes: 1,
  },
  {
    id: "LD-1048",
    customer: "Sai Steel Traders",
    from: "Rajkot",
    to: "Delhi",
    date: "2026-12-27",
    weightKg: 15000,
    goods: "Building material (cement, steel)",
    typeCode: "MCV_24FT",
    body: "Open",
    budget: 41000,
    posted: "3 hours ago",
    quotes: 2,
  },
  {
    id: "LD-1044",
    customer: "Halar Polymers",
    from: "Jamnagar",
    to: "Surat",
    date: "2026-12-28",
    weightKg: 6000,
    goods: "Plastic & polymers",
    typeCode: "ICV_19FT",
    body: "Closed",
    posted: "Yesterday",
    quotes: 0,
  },
  {
    id: "LD-1042",
    customer: "Patel Ceramics",
    from: "Morbi",
    to: "Jaipur",
    date: "2026-12-30",
    weightKg: 12000,
    goods: "Ceramic tiles & sanitaryware",
    typeCode: "MCV_24FT",
    body: "Closed",
    budget: 32000,
    posted: "Yesterday",
    quotes: 3,
  },
  {
    id: "LD-1063",
    customer: "Gokul Packaging",
    from: "Morbi",
    to: "Kolkata",
    date: "2026-12-29",
    weightKg: 18000,
    goods: "Ceramic tiles & sanitaryware",
    typeCode: "CONT_32FT_MXL",
    body: "Container",
    posted: "5 hours ago",
    quotes: 1,
  },
  {
    id: "LD-1065",
    customer: "Kaveri Foods",
    from: "Rajkot",
    to: "Bengaluru",
    date: "2026-12-28",
    weightKg: 9000,
    goods: "Food grains & pulses",
    typeCode: "MCV_22FT",
    body: "Closed",
    budget: 70000,
    posted: "2 hours ago",
    quotes: 0,
  },
  {
    id: "LD-1066",
    customer: "Mehta Textiles",
    from: "Surat",
    to: "Rajkot",
    date: "2026-12-26",
    weightKg: 5000,
    goods: "Textiles & garments",
    typeCode: "LCV_17FT",
    body: "Closed",
    budget: 13000,
    posted: "Today",
    quotes: 0,
  },
  {
    id: "LD-1060",
    customer: "Prime FMCG Distributors",
    from: "Delhi",
    to: "Ahmedabad",
    date: "2026-12-26",
    weightKg: 8000,
    goods: "FMCG & packaged goods",
    typeCode: "ICV_20FT",
    body: "Closed",
    budget: 27000,
    posted: "2 hours ago",
    quotes: 1,
  },
  {
    id: "LD-1061",
    customer: "Prime Electronics",
    from: "Gurugram",
    to: "Rajkot",
    date: "2026-12-27",
    weightKg: 6000,
    goods: "Electronics",
    typeCode: "ICV_19FT",
    body: "Closed",
    budget: 26000,
    posted: "4 hours ago",
    quotes: 2,
  },
  {
    id: "LD-1058",
    customer: "City Furniture House",
    from: "Delhi",
    to: "Jaipur",
    date: "2026-12-26",
    weightKg: 5000,
    goods: "Furniture",
    typeCode: "LCV_17FT",
    body: "Closed",
    budget: 11000,
    posted: "Yesterday",
    quotes: 3,
  },
  {
    id: "LD-1067",
    customer: "Northern Agro Mills",
    from: "Ludhiana",
    to: "Ahmedabad",
    date: "2026-12-28",
    weightKg: 14000,
    goods: "Food grains & pulses",
    typeCode: "MCV_24FT",
    body: "Open",
    budget: 46000,
    posted: "6 hours ago",
    quotes: 1,
  },
  {
    id: "LD-1069",
    customer: "Sunrise Chemicals",
    from: "Vadodara",
    to: "Pune",
    date: "2026-12-27",
    weightKg: 9000,
    goods: "Chemicals (non-hazardous)",
    typeCode: "ICV_20FT",
    body: "Closed",
    budget: 22000,
    posted: "Today",
    quotes: 0,
  },
];

// ─── Reports (agency, sample numbers) ───

export const WEEKLY_ACTIVITY = [
  { week: "2 Nov", enquiries: 9, bookings: 2 },
  { week: "9 Nov", enquiries: 12, bookings: 3 },
  { week: "16 Nov", enquiries: 10, bookings: 3 },
  { week: "23 Nov", enquiries: 15, bookings: 4 },
  { week: "30 Nov", enquiries: 14, bookings: 3 },
  { week: "7 Dec", enquiries: 19, bookings: 5 },
  { week: "14 Dec", enquiries: 17, bookings: 4 },
  { week: "21 Dec", enquiries: 23, bookings: 6 },
];

export const REPORT_SUMMARY = {
  enquiries: 119,
  enquiriesPrev: 88,
  bookings: 30,
  bookingsPrev: 22,
  replyMinutes: 25,
  replyMinutesPrev: 34,
  profileViews: 318,
  profileViewsPrev: 241,
};

// ─── Helpers ───

export function findFleetVehicle(id: string | undefined) {
  return VEHICLES.find((v) => v.id === id);
}

export function findFleetDriver(id: string | undefined) {
  return DRIVERS.find((d) => d.id === id);
}

export function driverForVehicle(vehicleId: string) {
  return DRIVERS.find((d) => d.vehicleId === vehicleId);
}

export function findTruckPost(id: string) {
  return TRUCK_POSTS.find((p) => p.id === id);
}

export function postsFor(role: Role) {
  return TRUCK_POSTS.filter((p) => p.owner === (role === "driver" ? "driver" : "agency"));
}

export function findRegularRoute(id: string) {
  return REGULAR_ROUTES.find((r) => r.id === id);
}

export function findRateCard(id: string) {
  return RATE_CARDS.find((c) => c.id === id);
}

/** Whole days from the sample "today" to a YYYY-MM-DD date (negative = past). */
export function daysFromToday(date: string): number {
  const ms = Date.parse(`${date}T12:00:00+05:30`) - Date.parse(`${SAMPLE_TODAY}T12:00:00+05:30`);
  return Math.round(ms / 86_400_000);
}

function city(name: string): City | undefined {
  return findCity(name) ?? CITIES.find((c) => c.name === name);
}

/** Road km between two known cities (0 when unknown). */
export function kmBetween(a: string, b: string): number {
  const ca = city(a);
  const cb = city(b);
  return ca && cb ? roadKm(ca, cb) : 0;
}

/**
 * Extra km a truck drives if it takes this load on its way from `current` to `home`.
 * Preview stand-in for the matching engine's detour check (docs/08).
 */
export function detourKm(
  current: string,
  home: string,
  load: Pick<BoardLoad, "from" | "to">,
): number {
  const direct = kmBetween(current, home);
  const withLoad =
    kmBetween(current, load.from) + kmBetween(load.from, load.to) + kmBetween(load.to, home);
  return Math.max(0, withLoad - direct);
}

/** Loads a truck can carry on its posted trip (preview matching). */
export function matchLoadsForTruck(opts: {
  from: string;
  to: string;
  maxExtraKm: number;
  capacityKg: number;
  availableFrom: string;
  availableTo: string;
}): Array<{ load: BoardLoad; extraKm: number }> {
  const inWindow = (date: string) =>
    daysFromToday(date) >= daysFromToday(opts.availableFrom) - 1 &&
    daysFromToday(date) <= daysFromToday(opts.availableTo) + 2;
  const limit = Math.max(opts.maxExtraKm, 60);
  return LOAD_BOARD.filter((l) => l.weightKg <= opts.capacityKg && inWindow(l.date))
    .map((load) => ({
      load,
      extraKm:
        opts.to === "Any city"
          ? kmBetween(opts.from, load.from)
          : detourKm(opts.from, opts.to, load),
    }))
    .filter((m) => m.extraKm <= (opts.to === "Any city" ? 150 : limit))
    .sort((a, b) => a.extraKm - b.extraKm);
}
