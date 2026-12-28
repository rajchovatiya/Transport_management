// ─── Sample invite links (S-24). Team invites come from an agency; referral codes from any user. ───

export type Invite =
  | {
      kind: "team";
      token: string;
      from: string;
      business: string;
      role: "Manager" | "Staff" | "Driver";
      expires: string;
    }
  | {
      kind: "referral";
      token: string;
      from: string;
      business: string;
      audience: "transporter" | "customer";
    };

export const INVITES: Invite[] = [
  {
    kind: "team",
    token: "TEAM-8K2P",
    from: "Vikram",
    business: "Bharat Roadlines",
    role: "Staff",
    expires: "2026-12-31",
  },
  {
    kind: "team",
    token: "TEAM-4H7D",
    from: "Vikram",
    business: "Bharat Roadlines",
    role: "Driver",
    expires: "2026-12-31",
  },
  {
    kind: "referral",
    token: "BHARAT24",
    from: "Vikram",
    business: "Bharat Roadlines",
    audience: "transporter",
  },
  {
    kind: "referral",
    token: "RAVI5678",
    from: "Ravi K.",
    business: "owner-driver, Rajkot",
    audience: "transporter",
  },
  {
    kind: "referral",
    token: "PATEL42",
    from: "Meena",
    business: "Patel Ceramics",
    audience: "customer",
  },
];

export const findInvite = (token: string) =>
  INVITES.find((i) => i.token.toLowerCase() === token.toLowerCase());

export const ROLE_CAN: Record<"Manager" | "Staff" | "Driver", string[]> = {
  Manager: [
    "Post trucks and routes",
    "Reply to enquiries and send quotes",
    "Manage bookings, trucks and drivers",
  ],
  Staff: ["Post trucks", "Reply to enquiries", "Update bookings"],
  Driver: ["See your trips", "Update trip status with big buttons", "Upload the delivery photo"],
};
