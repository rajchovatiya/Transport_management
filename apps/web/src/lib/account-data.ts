import type { Role } from "./types";

// ─── F2 sample data: notifications, alerts, devices, reviews, customer loads. ───

export type NotificationKind =
  "quote" | "enquiry" | "booking" | "alert" | "review" | "safety" | "system";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  text: string;
  when: string;
  group: "Today" | "Yesterday" | "Earlier";
  href: string;
  unread: boolean;
};

export const NOTIFICATIONS: Record<Role, AppNotification[]> = {
  customer: [
    {
      id: "n1",
      kind: "quote",
      title: "New quote: ₹33,000",
      text: "Sagar Freight Carriers sent a quote for Morbi → Jaipur.",
      when: "10:42 am",
      group: "Today",
      href: "/loads/LD-1042",
      unread: true,
    },
    {
      id: "n2",
      kind: "booking",
      title: "Your truck crossed Ahmedabad",
      text: "Booking TX-2612-000123, Morbi → Pune.",
      when: "9:15 am",
      group: "Today",
      href: "/bookings/TX-2612-000123",
      unread: true,
    },
    {
      id: "n3",
      kind: "enquiry",
      title: "Bharat Roadlines replied",
      text: "“Yes, truck available. Are the boxes on pallets?”",
      when: "9:21 am",
      group: "Today",
      href: "/enquiries",
      unread: false,
    },
    {
      id: "n4",
      kind: "alert",
      title: "2 new trucks: Morbi → Jaipur",
      text: "Matches your saved alert for 24 ft trucks.",
      when: "Yesterday, 6:10 pm",
      group: "Yesterday",
      href: "/search?from=Morbi&to=Jaipur&weight=12000",
      unread: true,
    },
    {
      id: "n5",
      kind: "review",
      title: "How was Highway Star Logistics?",
      text: "Rate your Morbi → Ahmedabad trip. It helps other customers.",
      when: "Yesterday, 10:00 am",
      group: "Yesterday",
      href: "/bookings/TX-2612-000117",
      unread: false,
    },
    {
      id: "n6",
      kind: "safety",
      title: "Safety tip",
      text: "Never pay any advance before the truck reaches your pickup point.",
      when: "20 Dec",
      group: "Earlier",
      href: "/#safety",
      unread: false,
    },
  ],
  agency: [
    {
      id: "n1",
      kind: "enquiry",
      title: "New enquiry from Mehta Textiles",
      text: "Surat → Kolkata, 9 tonnes, 32 ft container.",
      when: "11:05 am",
      group: "Today",
      href: "/enquiries?id=ENQ-2612-0421",
      unread: true,
    },
    {
      id: "n2",
      kind: "enquiry",
      title: "Patel Ceramics replied",
      text: "“Can you do ₹30,000? Then I will confirm today.”",
      when: "10:42 am",
      group: "Today",
      href: "/enquiries?id=ENQ-2612-0418",
      unread: true,
    },
    {
      id: "n3",
      kind: "alert",
      title: "3 new loads from Rajkot",
      text: "Including Rajkot → Delhi, 15 tonnes, budget ₹41,000.",
      when: "9:30 am",
      group: "Today",
      href: "/find-loads",
      unread: true,
    },
    {
      id: "n4",
      kind: "system",
      title: "2 truck posts need a check",
      text: "Are GJ 03 DX 2209 and GJ 10 HK 3357 still free?",
      when: "8:00 am",
      group: "Today",
      href: "/posts",
      unread: false,
    },
    {
      id: "n5",
      kind: "booking",
      title: "Krishna Agro accepted your quote",
      text: "Booking TX-2612-000131, Rajkot → Mumbai. Assign a truck.",
      when: "22 Dec",
      group: "Earlier",
      href: "/bookings/TX-2612-000131",
      unread: false,
    },
    {
      id: "n6",
      kind: "review",
      title: "New 5★ review",
      text: "Om Engineering: “Third time booking with them. Always reliable.”",
      when: "23 Dec",
      group: "Yesterday",
      href: "/t/bharat-roadlines/reviews",
      unread: false,
    },
  ],
  driver: [
    {
      id: "n1",
      kind: "booking",
      title: "Load confirmed: Delhi → Rajkot",
      text: "Northern Appliances, pickup 26 Dec at Okhla. ₹25,000.",
      when: "10:15 am",
      group: "Today",
      href: "/trip",
      unread: true,
    },
    {
      id: "n2",
      kind: "alert",
      title: "Loads on your way home",
      text: "2 new loads between Delhi and Rajkot.",
      when: "8:40 am",
      group: "Today",
      href: "/find-loads",
      unread: true,
    },
    {
      id: "n3",
      kind: "review",
      title: "New 5★ review",
      text: "Sai Steel Traders: “Good driver, reached a day early.”",
      when: "22 Dec",
      group: "Earlier",
      href: "/t/ravi-owner-driver/reviews",
      unread: false,
    },
    {
      id: "n4",
      kind: "safety",
      title: "Safety tip",
      text: "Never pay anyone “commission” to get a load. Loads here are free.",
      when: "20 Dec",
      group: "Earlier",
      href: "/#safety",
      unread: false,
    },
  ],
};

export type SavedAlert = {
  id: string;
  from: string;
  to: string;
  truck: string;
  channels: { whatsapp: boolean; email: boolean; app: boolean };
  active: boolean;
  matches7d: number;
};

export const ALERTS: Record<"customer" | "carrier", SavedAlert[]> = {
  customer: [
    {
      id: "a1",
      from: "Morbi",
      to: "Jaipur",
      truck: "MCV_24FT",
      channels: { whatsapp: true, email: false, app: true },
      active: true,
      matches7d: 6,
    },
    {
      id: "a2",
      from: "Morbi",
      to: "Kolkata",
      truck: "CONT_32FT_MXL",
      channels: { whatsapp: true, email: true, app: true },
      active: true,
      matches7d: 2,
    },
    {
      id: "a3",
      from: "Morbi",
      to: "Chennai",
      truck: "",
      channels: { whatsapp: false, email: false, app: true },
      active: false,
      matches7d: 0,
    },
  ],
  carrier: [
    {
      id: "a1",
      from: "Rajkot",
      to: "",
      truck: "",
      channels: { whatsapp: true, email: false, app: true },
      active: true,
      matches7d: 23,
    },
    {
      id: "a2",
      from: "Delhi",
      to: "Rajkot",
      truck: "ICV_20FT",
      channels: { whatsapp: true, email: false, app: true },
      active: true,
      matches7d: 5,
    },
  ],
};

export const SESSIONS = [
  { id: "s1", device: "Chrome on Windows", place: "Rajkot", when: "Active now", current: true },
  {
    id: "s2",
    device: "Chrome on Android phone",
    place: "Rajkot",
    when: "2 hours ago",
    current: false,
  },
  { id: "s3", device: "Edge on Windows", place: "Ahmedabad", when: "5 days ago", current: false },
];

export type CustomerLoad = {
  id: string;
  from: string;
  to: string;
  goods: string;
  weightKg: number;
  date: string;
  status: "open" | "booked" | "closed";
  quotes: number;
  views: number;
  posted: string;
  bookingNumber?: string;
};

export const CUSTOMER_LOADS: CustomerLoad[] = [
  {
    id: "LD-1042",
    from: "Morbi",
    to: "Jaipur",
    goods: "Ceramic tiles & sanitaryware",
    weightKg: 12000,
    date: "2026-12-30",
    status: "open",
    quotes: 3,
    views: 46,
    posted: "Yesterday",
  },
  {
    id: "LD-1045",
    from: "Morbi",
    to: "Chennai",
    goods: "Ceramic tiles & sanitaryware",
    weightKg: 15000,
    date: "2027-01-03",
    status: "open",
    quotes: 0,
    views: 7,
    posted: "Today, 9:30 am",
  },
  {
    id: "LD-1039",
    from: "Morbi",
    to: "Pune",
    goods: "Ceramic tiles & sanitaryware",
    weightKg: 9000,
    date: "2026-12-23",
    status: "booked",
    quotes: 4,
    views: 58,
    posted: "20 Dec",
    bookingNumber: "TX-2612-000123",
  },
  {
    id: "LD-1033",
    from: "Morbi",
    to: "Ahmedabad",
    goods: "Ceramic tiles & sanitaryware",
    weightKg: 8000,
    date: "2026-12-19",
    status: "booked",
    quotes: 5,
    views: 61,
    posted: "17 Dec",
    bookingNumber: "TX-2612-000117",
  },
  {
    id: "LD-1030",
    from: "Morbi",
    to: "Kolkata",
    goods: "Ceramic tiles & sanitaryware",
    weightKg: 18000,
    date: "2026-12-15",
    status: "closed",
    quotes: 1,
    views: 22,
    posted: "12 Dec",
  },
];

export const REVIEW_TAGS = [
  "On time",
  "Careful with goods",
  "Polite",
  "Fair price",
  "Good truck",
  "Kept me updated",
];

export const REVIEW_POOL = [
  {
    name: "Patel Ceramics",
    rating: 5,
    when: "2 weeks ago",
    tags: ["On time", "Good truck"],
    text: "Truck came on time and the driver was careful with the tiles.",
    reply: "Thank you! See you on the next trip.",
  },
  {
    name: "Om Engineering",
    rating: 5,
    when: "1 day ago",
    tags: ["On time", "Careful with goods"],
    text: "Third time booking with them. Always reliable.",
    reply: "Thank you, sir. Happy to serve again.",
  },
  {
    name: "Krishna Agro",
    rating: 4,
    when: "1 month ago",
    tags: ["Fair price"],
    text: "Good service. Reached one day late due to traffic at the check post, but they kept us informed.",
  },
  {
    name: "Sai Steel Traders",
    rating: 5,
    when: "3 days ago",
    tags: ["On time", "Polite"],
    text: "Good driver, reached a day early.",
  },
  {
    name: "Halar Polymers",
    rating: 4,
    when: "3 weeks ago",
    tags: ["Kept me updated"],
    text: "Regular updates on WhatsApp. Unloading took some time.",
  },
  {
    name: "Kaveri Foods",
    rating: 5,
    when: "1 month ago",
    tags: ["Fair price", "Good truck"],
    text: "Clean truck, no smell. Grains reached safely.",
  },
  {
    name: "Gokul Packaging",
    rating: 3,
    when: "2 months ago",
    tags: [],
    text: "Truck came 6 hours late. Goods were fine.",
    reply: "Sorry for the delay. We have changed the driver on this route.",
  },
  {
    name: "Mehta Textiles",
    rating: 5,
    when: "2 months ago",
    tags: ["Polite", "Careful with goods"],
    text: "Saree bundles packed well, no damage.",
  },
  {
    name: "City Furniture House",
    rating: 4,
    when: "3 months ago",
    tags: ["Careful with goods"],
    text: "Furniture wrapped properly. Price was a little high.",
  },
  {
    name: "Prime Electronics",
    rating: 5,
    when: "3 months ago",
    tags: ["On time", "Kept me updated"],
    text: "Very professional. Will book again.",
  },
];

/** Rough star split that adds up to `count` and averages near `rating` (preview only). */
export function ratingSplit(rating: number, count: number): Record<1 | 2 | 3 | 4 | 5, number> {
  const w = { 5: Math.max(0, rating - 3.6) * 1.6, 4: 0.55, 3: 0.12, 2: 0.05, 1: 0.03 };
  const sum = w[5] + w[4] + w[3] + w[2] + w[1];
  const split = {
    5: 0,
    4: Math.round((count * w[4]) / sum),
    3: Math.round((count * w[3]) / sum),
    2: Math.round((count * w[2]) / sum),
    1: Math.round((count * w[1]) / sum),
  };
  split[5] = Math.max(0, count - split[4] - split[3] - split[2] - split[1]);
  return split;
}
