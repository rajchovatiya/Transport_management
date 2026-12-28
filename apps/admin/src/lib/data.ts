// ─── F4 admin sample data. Replaced by /admin/v1 APIs in M6. Names match the website preview. ───
// Phone numbers here are made up. Full numbers use the 90000 range and are marked as samples.

export type Period = "today" | "7d" | "30d";

export const KPIS: Record<Period, Record<string, number>> = {
  today: {
    users: 1284,
    signups: 38,
    agencies: 212,
    drivers: 341,
    vehicles: 1960,
    truckPosts: 486,
    routes: 640,
    loads: 173,
    searches: 912,
    zeroResults: 64,
    reveals: 233,
    enquiries: 118,
    responseRate: 71,
    firstReplyMin: 18,
    bookings: 21,
    completed: 14,
    cancelled: 2,
    disputed: 1,
    reports: 9,
    suspended: 6,
    freshness: 78,
  },
  "7d": {
    users: 1284,
    signups: 241,
    agencies: 212,
    drivers: 341,
    vehicles: 1960,
    truckPosts: 486,
    routes: 640,
    loads: 173,
    searches: 5870,
    zeroResults: 402,
    reveals: 1490,
    enquiries: 744,
    responseRate: 69,
    firstReplyMin: 21,
    bookings: 131,
    completed: 92,
    cancelled: 11,
    disputed: 4,
    reports: 37,
    suspended: 6,
    freshness: 78,
  },
  "30d": {
    users: 1284,
    signups: 902,
    agencies: 212,
    drivers: 341,
    vehicles: 1960,
    truckPosts: 486,
    routes: 640,
    loads: 173,
    searches: 23140,
    zeroResults: 1710,
    reveals: 5820,
    enquiries: 2910,
    responseRate: 67,
    firstReplyMin: 24,
    bookings: 498,
    completed: 361,
    cancelled: 44,
    disputed: 13,
    reports: 129,
    suspended: 6,
    freshness: 78,
  },
};

export const SIGNUPS_14D = [
  { label: "11 Dec", value: 22 },
  { label: "12 Dec", value: 27 },
  { label: "13 Dec", value: 19 },
  { label: "14 Dec", value: 31 },
  { label: "15 Dec", value: 35 },
  { label: "16 Dec", value: 29 },
  { label: "17 Dec", value: 33 },
  { label: "18 Dec", value: 41 },
  { label: "19 Dec", value: 37 },
  { label: "20 Dec", value: 30 },
  { label: "21 Dec", value: 26 },
  { label: "22 Dec", value: 44 },
  { label: "23 Dec", value: 48 },
  { label: "24 Dec", value: 38 },
];

export const FUNNEL_30D = [
  { step: "Searches", value: 23140 },
  { step: "Contact seen", value: 5820 },
  { step: "Enquiries", value: 2910 },
  { step: "Quotes", value: 1940 },
  { step: "Bookings", value: 498 },
];

export type LaneHealth = {
  from: string;
  to: string;
  searches: number;
  trucks: number;
  loads: number;
  zeroPct: number;
};

export const LANE_HEALTH: LaneHealth[] = [
  { from: "Morbi", to: "Jaipur", searches: 612, trucks: 41, loads: 38, zeroPct: 2 },
  { from: "Rajkot", to: "Delhi", searches: 548, trucks: 63, loads: 29, zeroPct: 1 },
  { from: "Surat", to: "Kolkata", searches: 421, trucks: 9, loads: 34, zeroPct: 18 },
  { from: "Ahmedabad", to: "Bengaluru", searches: 377, trucks: 14, loads: 22, zeroPct: 11 },
  { from: "Rajkot", to: "Guwahati", searches: 154, trucks: 1, loads: 12, zeroPct: 46 },
  { from: "Ludhiana", to: "Mumbai", searches: 302, trucks: 27, loads: 11, zeroPct: 3 },
  { from: "Indore", to: "Hyderabad", searches: 188, trucks: 4, loads: 15, zeroPct: 29 },
  { from: "Delhi", to: "Rajkot", searches: 266, trucks: 38, loads: 9, zeroPct: 0 },
];

export type OrgType = "customer" | "agency" | "driver";
export type OrgStatus = "active" | "suspended" | "banned";

export type Org = {
  id: string;
  name: string;
  type: OrgType;
  city: string;
  owner: string;
  phoneMasked: string;
  phoneSample: string;
  joined: string;
  status: OrgStatus;
  statusNote?: string;
  gstin?: string;
  trucks: number;
  listings: number;
  bookings: number;
  rating?: number;
  reportsAgainst: number;
  members: Array<{ name: string; role: string }>;
  signals: string[];
};

export const ORGS: Org[] = [
  {
    id: "org-101",
    name: "Bharat Roadlines",
    type: "agency",
    city: "Rajkot",
    owner: "Vikram Bhatt",
    phoneMasked: "+91 98•••••210",
    phoneSample: "+91 90000 00210",
    joined: "2026-11-02",
    status: "active",
    gstin: "24AABCB••••1Z5",
    trucks: 12,
    listings: 17,
    bookings: 46,
    rating: 4.7,
    reportsAgainst: 0,
    members: [
      { name: "Vikram Bhatt", role: "Owner" },
      { name: "Nilesh", role: "Manager" },
      { name: "Pooja", role: "Staff" },
    ],
    signals: [],
  },
  {
    id: "org-102",
    name: "Highway Star Logistics",
    type: "agency",
    city: "Ahmedabad",
    owner: "Harish Shah",
    phoneMasked: "+91 97•••••118",
    phoneSample: "+91 90000 00118",
    joined: "2026-11-05",
    status: "active",
    trucks: 28,
    listings: 22,
    bookings: 71,
    rating: 4.5,
    reportsAgainst: 1,
    members: [
      { name: "Harish Shah", role: "Owner" },
      { name: "Asha", role: "Manager" },
    ],
    signals: [],
  },
  {
    id: "org-103",
    name: "Ravi K.",
    type: "driver",
    city: "Rajkot",
    owner: "Ravi K.",
    phoneMasked: "+91 98•••••775",
    phoneSample: "+91 90000 00775",
    joined: "2026-11-20",
    status: "active",
    trucks: 1,
    listings: 2,
    bookings: 9,
    rating: 4.9,
    reportsAgainst: 0,
    members: [{ name: "Ravi K.", role: "Owner-driver" }],
    signals: [],
  },
  {
    id: "org-104",
    name: "Sagar Freight Carriers",
    type: "agency",
    city: "Mumbai",
    owner: "Sagar Patil",
    phoneMasked: "+91 99•••••604",
    phoneSample: "+91 90000 00604",
    joined: "2026-11-11",
    status: "active",
    trucks: 18,
    listings: 12,
    bookings: 38,
    rating: 4.3,
    reportsAgainst: 2,
    members: [{ name: "Sagar Patil", role: "Owner" }],
    signals: ["2 cancellations after confirming this month"],
  },
  {
    id: "org-105",
    name: "Patel Ceramics",
    type: "customer",
    city: "Morbi",
    owner: "Meena Patel",
    phoneMasked: "+91 98•••••450",
    phoneSample: "+91 90000 00450",
    joined: "2026-11-14",
    status: "active",
    trucks: 0,
    listings: 2,
    bookings: 6,
    reportsAgainst: 0,
    members: [{ name: "Meena Patel", role: "Owner" }],
    signals: [],
  },
  {
    id: "org-106",
    name: "Krishna Agro",
    type: "customer",
    city: "Rajkot",
    owner: "Kishor Vaghela",
    phoneMasked: "+91 99•••••377",
    phoneSample: "+91 90000 00377",
    joined: "2026-12-01",
    status: "active",
    trucks: 0,
    listings: 1,
    bookings: 3,
    reportsAgainst: 0,
    members: [{ name: "Kishor Vaghela", role: "Owner" }],
    signals: [],
  },
  {
    id: "org-107",
    name: "Quick Load Services",
    type: "agency",
    city: "Delhi",
    owner: "Unknown",
    phoneMasked: "+91 70•••••931",
    phoneSample: "+91 90000 00931",
    joined: "2026-12-21",
    status: "active",
    trucks: 0,
    listings: 14,
    bookings: 0,
    reportsAgainst: 4,
    members: [{ name: "Rahul", role: "Owner" }],
    signals: [
      "14 load posts in 20 minutes",
      "Asked 3 drivers for ‘token money’",
      "Same device as a banned account",
    ],
  },
  {
    id: "org-108",
    name: "Shree Ganesh Transport",
    type: "agency",
    city: "Surat",
    owner: "Mahesh Rana",
    phoneMasked: "+91 93•••••552",
    phoneSample: "+91 90000 00552",
    joined: "2026-11-25",
    status: "suspended",
    statusNote: "7 days: no-show on 3 bookings. Ends 28 Dec.",
    trucks: 6,
    listings: 0,
    bookings: 11,
    rating: 3.1,
    reportsAgainst: 3,
    members: [{ name: "Mahesh Rana", role: "Owner" }],
    signals: ["3 no-shows in 10 days"],
  },
  {
    id: "org-109",
    name: "Gurpreet Singh",
    type: "driver",
    city: "Ludhiana",
    owner: "Gurpreet Singh",
    phoneMasked: "+91 98•••••240",
    phoneSample: "+91 90000 00240",
    joined: "2026-12-03",
    status: "active",
    trucks: 1,
    listings: 1,
    bookings: 4,
    rating: 4.8,
    reportsAgainst: 0,
    members: [{ name: "Gurpreet Singh", role: "Owner-driver" }],
    signals: [],
  },
  {
    id: "org-110",
    name: "Fast Cargo Hub",
    type: "agency",
    city: "Jaipur",
    owner: "Unknown",
    phoneMasked: "+91 62•••••017",
    phoneSample: "+91 90000 00017",
    joined: "2026-12-10",
    status: "banned",
    statusNote: "Advance-payment fraud confirmed by 5 reports.",
    trucks: 0,
    listings: 0,
    bookings: 0,
    reportsAgainst: 5,
    members: [{ name: "Anil", role: "Owner" }],
    signals: ["Phone and UPI ID on blocklist"],
  },
];

export const findOrg = (id: string) => ORGS.find((o) => o.id === id);

export type ModItem = {
  id: string;
  kind: "Truck post" | "Load post" | "Regular route" | "Profile";
  title: string;
  orgId: string;
  rule: string;
  excerpt: string;
  flagged: string;
};

export const MODERATION: ModItem[] = [
  {
    id: "M-551",
    kind: "Load post",
    title: "Delhi → Mumbai, 20 t steel",
    orgId: "org-107",
    rule: "Words “advance token” in notes",
    excerpt: "Pay ₹2,000 advance token to confirm the load, rest on loading.",
    flagged: "12 min ago",
  },
  {
    id: "M-550",
    kind: "Load post",
    title: "Delhi → Pune, 18 t",
    orgId: "org-107",
    rule: "14 posts in 20 minutes",
    excerpt: "Urgent load, many loads available, call now.",
    flagged: "25 min ago",
  },
  {
    id: "M-548",
    kind: "Truck post",
    title: "Mumbai → Nagpur, 24 ft",
    orgId: "org-104",
    rule: "UPI ID in notes",
    excerpt: "Booking amount on sagar@upi before trip.",
    flagged: "1 hour ago",
  },
  {
    id: "M-545",
    kind: "Profile",
    title: "Business profile text",
    orgId: "org-102",
    rule: "Phone number in description",
    excerpt: "Call 97xxx xxx18 for best rates, no need to use app.",
    flagged: "3 hours ago",
  },
  {
    id: "M-541",
    kind: "Regular route",
    title: "Surat → Kolkata, daily",
    orgId: "org-108",
    rule: "Account is suspended",
    excerpt: "Route created 10 minutes before suspension.",
    flagged: "Yesterday",
  },
];

export type ReportItem = {
  id: string;
  priority: "high" | "medium" | "low";
  reason: string;
  targetOrgId: string;
  target: string;
  by: string;
  text: string;
  at: string;
  status: "open" | "investigating" | "closed";
};

export const REPORTS: ReportItem[] = [
  {
    id: "R-2301",
    priority: "high",
    reason: "Asked for advance or token money",
    targetOrgId: "org-107",
    target: "Load post LD-1077",
    by: "Gurpreet Singh (driver)",
    text: "He asked ₹1,500 on UPI to ‘book’ the load before telling the pickup address.",
    at: "Today, 11:20 am",
    status: "open",
  },
  {
    id: "R-2299",
    priority: "high",
    reason: "Goods damaged or missing",
    targetOrgId: "org-108",
    target: "Booking TX-2612-000087",
    by: "Krishna Agro (customer)",
    text: "4 bags missing at delivery. Driver not picking up calls.",
    at: "Today, 9:05 am",
    status: "investigating",
  },
  {
    id: "R-2296",
    priority: "medium",
    reason: "Fake or wrong listing",
    targetOrgId: "org-107",
    target: "Profile",
    by: "Ravi K. (driver)",
    text: "No such office at the address. All loads look copied.",
    at: "Yesterday",
    status: "open",
  },
  {
    id: "R-2290",
    priority: "medium",
    reason: "Wrong or switched-off number",
    targetOrgId: "org-104",
    target: "Truck post TP-3188",
    by: "Patel Ceramics (customer)",
    text: "Number always switched off.",
    at: "22 Dec",
    status: "open",
  },
  {
    id: "R-2281",
    priority: "low",
    reason: "Rude or abusive behaviour",
    targetOrgId: "org-102",
    target: "Chat",
    by: "Om Engineering (customer)",
    text: "Used bad language when I asked for a lower price.",
    at: "21 Dec",
    status: "closed",
  },
];

export type BlockType =
  "Phone" | "GSTIN" | "PAN" | "Vehicle number" | "UPI ID" | "Device" | "IP address";
export type BlockEntry = {
  id: string;
  type: BlockType;
  value: string;
  reason: string;
  by: string;
  at: string;
};

export const BLOCKLIST: BlockEntry[] = [
  {
    id: "b1",
    type: "Phone",
    value: "+91 62•••••017",
    reason: "Advance-payment fraud (Fast Cargo Hub)",
    by: "Neha (Trust & Safety)",
    at: "2026-12-19",
  },
  {
    id: "b2",
    type: "UPI ID",
    value: "fastcargo••••@upi",
    reason: "Used to collect token money",
    by: "Neha (Trust & Safety)",
    at: "2026-12-19",
  },
  {
    id: "b3",
    type: "Device",
    value: "Android • 7f3a…c21",
    reason: "Same device as banned account",
    by: "System rule",
    at: "2026-12-21",
  },
  {
    id: "b4",
    type: "Vehicle number",
    value: "RJ14 ••• 9921",
    reason: "Fake RC used in listings",
    by: "Arjun (Ops)",
    at: "2026-12-12",
  },
];

export type AdminBooking = {
  number: string;
  from: string;
  to: string;
  customer: string;
  carrier: string;
  amount: number;
  status: "Waiting for truck" | "Truck assigned" | "On the way" | "Delivered" | "Cancelled";
  created: string;
  disputeId?: string;
};

export const BOOKINGS: AdminBooking[] = [
  {
    number: "TX-2612-000146",
    from: "Delhi",
    to: "Rajkot",
    customer: "Northern Appliances",
    carrier: "Ravi K.",
    amount: 25000,
    status: "Truck assigned",
    created: "2026-12-24",
  },
  {
    number: "TX-2612-000131",
    from: "Rajkot",
    to: "Mumbai",
    customer: "Krishna Agro",
    carrier: "Bharat Roadlines",
    amount: 24000,
    status: "Waiting for truck",
    created: "2026-12-22",
  },
  {
    number: "TX-2612-000123",
    from: "Morbi",
    to: "Pune",
    customer: "Patel Ceramics",
    carrier: "Bharat Roadlines",
    amount: 28500,
    status: "On the way",
    created: "2026-12-22",
  },
  {
    number: "TX-2612-000117",
    from: "Morbi",
    to: "Ahmedabad",
    customer: "Patel Ceramics",
    carrier: "Highway Star Logistics",
    amount: 12500,
    status: "Delivered",
    created: "2026-12-18",
  },
  {
    number: "TX-2612-000108",
    from: "Rajkot",
    to: "Delhi",
    customer: "Sai Steel Traders",
    carrier: "Ravi K.",
    amount: 38000,
    status: "Delivered",
    created: "2026-12-18",
  },
  {
    number: "TX-2612-000102",
    from: "Rajkot",
    to: "Jaipur",
    customer: "Om Engineering",
    carrier: "Bharat Roadlines",
    amount: 30000,
    status: "Delivered",
    created: "2026-12-20",
  },
  {
    number: "TX-2612-000095",
    from: "Morbi",
    to: "Delhi",
    customer: "Patel Ceramics",
    carrier: "Sagar Freight Carriers",
    amount: 36000,
    status: "Cancelled",
    created: "2026-12-16",
  },
  {
    number: "TX-2612-000087",
    from: "Rajkot",
    to: "Surat",
    customer: "Krishna Agro",
    carrier: "Shree Ganesh Transport",
    amount: 14000,
    status: "Delivered",
    created: "2026-12-15",
    disputeId: "D-0412",
  },
  {
    number: "TX-2612-000079",
    from: "Surat",
    to: "Kolkata",
    customer: "Mehta Textiles",
    carrier: "Shree Ganesh Transport",
    amount: 52000,
    status: "Delivered",
    created: "2026-12-11",
    disputeId: "D-0405",
  },
];

export const findAdminBooking = (n: string) => BOOKINGS.find((b) => b.number === n);

export type Dispute = {
  id: string;
  booking: string;
  type: string;
  raisedBy: string;
  against: string;
  amount: number;
  status: "open" | "mediating" | "resolved";
  opened: string;
  customerSays: string;
  transporterSays: string;
  evidence: string[];
  timeline: Array<{ at: string; text: string }>;
  outcome?: string;
};

export const DISPUTES: Dispute[] = [
  {
    id: "D-0412",
    booking: "TX-2612-000087",
    type: "Goods damaged or missing",
    raisedBy: "Krishna Agro",
    against: "Shree Ganesh Transport",
    amount: 14000,
    status: "mediating",
    opened: "2026-12-17",
    customerSays: "140 bags loaded, 136 delivered. LR shows 140. Asking ₹2,800 for 4 missing bags.",
    transporterSays:
      "Bags were counted at loading by their staff. We think the count was wrong at loading.",
    evidence: [
      "LR photo (140 bags)",
      "Delivery photo (signed, ‘4 short’ written)",
      "Loading video (customer)",
    ],
    timeline: [
      { at: "17 Dec, 6:10 pm", text: "Customer opened the dispute" },
      { at: "18 Dec, 10:00 am", text: "Support called both sides" },
      { at: "19 Dec, 4:30 pm", text: "Transporter sent their statement" },
    ],
  },
  {
    id: "D-0405",
    booking: "TX-2612-000079",
    type: "Truck very late",
    raisedBy: "Mehta Textiles",
    against: "Shree Ganesh Transport",
    amount: 52000,
    status: "resolved",
    opened: "2026-12-13",
    customerSays: "Truck reached 3 days late. Lost an order.",
    transporterSays: "Truck broke down near Nagpur. We informed the customer.",
    evidence: ["Chat history", "Repair bill photo"],
    timeline: [
      { at: "13 Dec", text: "Customer opened the dispute" },
      { at: "14 Dec", text: "Both sides spoke on a call with support" },
      { at: "15 Dec", text: "Transporter agreed to ₹3,000 discount" },
    ],
    outcome:
      "Settled: ₹3,000 discount on balance. Counted toward the transporter’s reliability score.",
  },
];

export const findDispute = (id: string) => DISPUTES.find((d) => d.id === id);

export type Place = {
  id: string;
  name: string;
  state: string;
  kind: "City" | "Transport nagar" | "Industrial area";
  pincode: string;
  aliases: string[];
};

export const PLACES: Place[] = [
  {
    id: "p1",
    name: "Rajkot",
    state: "Gujarat",
    kind: "City",
    pincode: "360001",
    aliases: ["Rajkot city"],
  },
  {
    id: "p2",
    name: "Aji GIDC",
    state: "Gujarat",
    kind: "Industrial area",
    pincode: "360003",
    aliases: ["Aji Vasahat"],
  },
  {
    id: "p3",
    name: "Transport Nagar, Rajkot",
    state: "Gujarat",
    kind: "Transport nagar",
    pincode: "360004",
    aliases: ["Gondal Road transport"],
  },
  {
    id: "p4",
    name: "Morbi",
    state: "Gujarat",
    kind: "City",
    pincode: "363641",
    aliases: ["Morvi"],
  },
  {
    id: "p5",
    name: "Sanjay Gandhi Transport Nagar",
    state: "Delhi",
    kind: "Transport nagar",
    pincode: "110042",
    aliases: ["SGTN"],
  },
  {
    id: "p6",
    name: "Kalamboli",
    state: "Maharashtra",
    kind: "Transport nagar",
    pincode: "410218",
    aliases: ["Kalamboli steel market"],
  },
  {
    id: "p7",
    name: "Sitapura Industrial Area",
    state: "Rajasthan",
    kind: "Industrial area",
    pincode: "302022",
    aliases: ["Sitapura RIICO"],
  },
  { id: "p8", name: "Ludhiana", state: "Punjab", kind: "City", pincode: "141001", aliases: [] },
];

export type VehicleTypeRow = {
  code: string;
  name: string;
  capacityT: number;
  perKm: number;
  active: boolean;
};

export const VEHICLE_TYPES: VehicleTypeRow[] = [
  { code: "MINI_7FT", name: "Mini truck 7 ft", capacityT: 1, perKm: 14, active: true },
  { code: "LCV_14FT", name: "14 ft truck", capacityT: 4, perKm: 20, active: true },
  { code: "LCV_17FT", name: "17 ft truck", capacityT: 5, perKm: 24, active: true },
  { code: "ICV_19FT", name: "19 ft truck", capacityT: 7, perKm: 27, active: true },
  { code: "ICV_20FT", name: "20 ft truck", capacityT: 9, perKm: 30, active: true },
  { code: "MCV_22FT", name: "22 ft truck", capacityT: 10, perKm: 33, active: true },
  { code: "MCV_24FT", name: "24 ft truck", capacityT: 15, perKm: 38, active: true },
  { code: "CONT_32FT_MXL", name: "32 ft container", capacityT: 18, perKm: 48, active: true },
  { code: "HCV_10W", name: "10-wheeler", capacityT: 19, perKm: 50, active: true },
  { code: "HCV_12W", name: "12-wheeler", capacityT: 25, perKm: 58, active: true },
  { code: "TRAILER_40FT", name: "40 ft trailer", capacityT: 30, perKm: 70, active: true },
];

export type GoodsRow = { name: string; active: boolean; note?: string };

export const GOODS: GoodsRow[] = [
  { name: "Ceramic tiles & sanitaryware", active: true },
  { name: "Machinery & parts", active: true },
  { name: "Food grains & pulses", active: true },
  { name: "Building material (cement, steel)", active: true },
  { name: "Textiles & garments", active: true },
  { name: "Electronics", active: true },
  { name: "Furniture", active: true },
  {
    name: "Chemicals (non-hazardous)",
    active: true,
    note: "Hazardous goods are not allowed in MVP",
  },
  { name: "Plastic & packaging", active: true },
  { name: "Fruits & vegetables", active: false, note: "Needs reefer trucks (Phase 2)" },
];

export const DIESEL: Array<{ state: string; price: number; updated: string }> = [
  { state: "Gujarat", price: 92.4, updated: "2026-12-20" },
  { state: "Maharashtra", price: 94.1, updated: "2026-12-20" },
  { state: "Delhi", price: 89.6, updated: "2026-12-20" },
  { state: "Rajasthan", price: 93.8, updated: "2026-12-20" },
  { state: "Punjab", price: 90.2, updated: "2026-12-20" },
  { state: "West Bengal", price: 92.9, updated: "2026-12-20" },
];

export type Staff = {
  id: string;
  name: string;
  email: string;
  role: "super" | "ops" | "trust" | "support" | "content" | "analyst";
  twoFactor: boolean;
  lastActive: string;
  active: boolean;
};

export const STAFF: Staff[] = [
  {
    id: "s1",
    name: "Founder",
    email: "founder@example.com",
    role: "super",
    twoFactor: true,
    lastActive: "Now",
    active: true,
  },
  {
    id: "s2",
    name: "Arjun",
    email: "arjun@example.com",
    role: "ops",
    twoFactor: true,
    lastActive: "10 min ago",
    active: true,
  },
  {
    id: "s3",
    name: "Neha",
    email: "neha@example.com",
    role: "trust",
    twoFactor: true,
    lastActive: "1 hour ago",
    active: true,
  },
  {
    id: "s4",
    name: "Imran",
    email: "imran@example.com",
    role: "support",
    twoFactor: true,
    lastActive: "Yesterday",
    active: true,
  },
  {
    id: "s5",
    name: "Priya",
    email: "priya@example.com",
    role: "content",
    twoFactor: false,
    lastActive: "5 days ago",
    active: true,
  },
];

export type AuditEntry = {
  id: string;
  at: string;
  actor: string;
  role: string;
  action: string;
  entity: string;
  detail?: string;
};

export const AUDIT_SEED: AuditEntry[] = [
  {
    id: "a-9",
    at: "2026-12-24T10:42:00+05:30",
    actor: "Neha",
    role: "Trust & Safety",
    action: "Removed listing",
    entity: "Load post LD-1071 (Quick Load Services)",
    detail: "Rule: advance token. Warned user.",
  },
  {
    id: "a-8",
    at: "2026-12-24T09:58:00+05:30",
    actor: "Imran",
    role: "Support Agent",
    action: "Revealed phone",
    entity: "Patel Ceramics",
    detail: "Reason: customer asked for callback about booking TX-2612-000123",
  },
  {
    id: "a-7",
    at: "2026-12-23T18:20:00+05:30",
    actor: "Arjun",
    role: "Admin (Ops Lead)",
    action: "Suspended account",
    entity: "Shree Ganesh Transport",
    detail: "7 days. Reason: 3 no-shows.",
  },
  {
    id: "a-6",
    at: "2026-12-23T12:05:00+05:30",
    actor: "Founder",
    role: "Super Admin",
    action: "Changed setting",
    entity: "Ask “still free?” after",
    detail: "Reminder 36 h → 48 h",
  },
  {
    id: "a-5",
    at: "2026-12-22T16:40:00+05:30",
    actor: "Arjun",
    role: "Admin (Ops Lead)",
    action: "Updated price",
    entity: "24 ft truck per-km rate",
    detail: "₹37 → ₹38",
  },
  {
    id: "a-4",
    at: "2026-12-21T11:15:00+05:30",
    actor: "System rule",
    role: "Automatic",
    action: "Blocked device",
    entity: "Android • 7f3a…c21",
    detail: "Same device as banned account",
  },
  {
    id: "a-3",
    at: "2026-12-19T15:30:00+05:30",
    actor: "Neha",
    role: "Trust & Safety",
    action: "Banned account",
    entity: "Fast Cargo Hub",
    detail: "Advance-payment fraud, 5 reports",
  },
];

/** Defaults from docs/14 §4–5, docs/08 and the PRD. Until verification (Phase 1.5) everyone uses the "new" limits. */
export const SETTINGS = {
  limits: [
    { key: "reveals", label: "Phone numbers a user can see per day", value: 15, unit: "per day" },
    { key: "enquiries", label: "Enquiries a user can send per day", value: 20, unit: "per day" },
    { key: "loads", label: "Load posts per account per day", value: 5, unit: "per day" },
    { key: "agencyPosts", label: "Active truck posts per agency", value: 10, unit: "posts" },
    { key: "driverPosts", label: "Active truck posts per driver", value: 3, unit: "posts" },
  ],
  expiry: [
    { key: "truckRemind", label: "Ask “still free?” after", value: 48, unit: "hours" },
    { key: "truckHide", label: "Hide truck post if not confirmed", value: 72, unit: "hours" },
    { key: "enquiryExpire", label: "Close unanswered enquiries after", value: 72, unit: "hours" },
    { key: "quoteValid", label: "A quote stays valid for", value: 48, unit: "hours" },
  ],
  matching: [
    { key: "radiusMetro", label: "Pickup and drop radius (cities)", value: 40, unit: "km" },
    { key: "radiusRural", label: "Pickup and drop radius (rural)", value: 60, unit: "km" },
    { key: "corridor", label: "Corridor width along the route", value: 25, unit: "km" },
    { key: "enRouteMax", label: "Largest en-route detour", value: 15, unit: "% of trip" },
  ],
  safety: [
    {
      key: "reportSpike",
      label: "Hide listings after this many reports in 7 days",
      value: 3,
      unit: "reports",
    },
    {
      key: "newAccount",
      label: "Lower limits for accounts younger than",
      value: 48,
      unit: "hours",
    },
  ],
};

export type Flag = { key: string; label: string; note: string; on: boolean; ready: boolean };

/** Switches. `ready: false` means the feature is not built yet, so the switch stays locked. */
export const FLAGS: Flag[] = [
  {
    key: "reviews",
    label: "Reviews after delivery",
    note: "Users can rate each other after a delivered booking",
    on: true,
    ready: true,
  },
  {
    key: "maintenance",
    label: "Maintenance banner on website",
    note: "Shows a notice to all users",
    on: false,
    ready: true,
  },
  {
    key: "whatsapp.notifications",
    label: "WhatsApp notifications",
    note: "Comes at launch (M7), after message templates are approved",
    on: false,
    ready: false,
  },
  {
    key: "monetization",
    label: "Paid plans and credits",
    note: "Phase 2",
    on: false,
    ready: false,
  },
  { key: "ptl", label: "Part loads (PTL)", note: "Phase 2", on: false, ready: false },
  {
    key: "masked_calling",
    label: "Calls without showing numbers",
    note: "Phase 2",
    on: false,
    ready: false,
  },
];
