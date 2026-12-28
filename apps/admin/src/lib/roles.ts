// ─── Admin roles and permissions (docs/11-admin-panel.md §2). The server enforces these in M6; the UI mirrors them. ───

export const PERMISSIONS = [
  "metrics:read",
  "orgs:read",
  "orgs:moderate",
  "pii:reveal",
  "listings:moderate",
  "bookings:read",
  "trust:manage",
  "disputes:manage",
  "reviews:moderate",
  "masterdata:read",
  "masterdata:write",
  "settings:write",
  "staff:manage",
  "audit:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const PERMISSION_LABEL: Record<Permission, string> = {
  "metrics:read": "See dashboard numbers",
  "orgs:read": "See users and businesses",
  "orgs:moderate": "Suspend, ban or restore accounts",
  "pii:reveal": "Reveal phone numbers (with reason)",
  "listings:moderate": "Approve or remove listings",
  "bookings:read": "See bookings",
  "trust:manage": "Handle reports and blocklist",
  "disputes:manage": "Handle disputes",
  "reviews:moderate": "Hide or publish reviews",
  "masterdata:read": "See places, trucks, goods, prices",
  "masterdata:write": "Change places, trucks, goods, prices",
  "settings:write": "Change platform settings and switches",
  "staff:manage": "Add staff and change roles",
  "audit:read": "See the audit log",
};

export type AdminRole = "super" | "ops" | "trust" | "support" | "content" | "analyst";

export const ROLES: Record<AdminRole, { label: string; who: string; perms: Permission[] }> = {
  super: { label: "Super Admin", who: "Founders", perms: [...PERMISSIONS] },
  ops: {
    label: "Admin (Ops Lead)",
    who: "Operations manager",
    perms: PERMISSIONS.filter((p) => p !== "settings:write" && p !== "staff:manage"),
  },
  trust: {
    label: "Trust & Safety",
    who: "Ops team",
    perms: [
      "metrics:read",
      "orgs:read",
      "orgs:moderate",
      "listings:moderate",
      "bookings:read",
      "trust:manage",
      "disputes:manage",
      "reviews:moderate",
      "audit:read",
    ],
  },
  support: {
    label: "Support Agent",
    who: "Support team",
    perms: ["orgs:read", "bookings:read", "pii:reveal", "masterdata:read"],
  },
  content: { label: "Content Manager", who: "Marketing", perms: ["masterdata:read"] },
  analyst: { label: "Analyst", who: "Read-only", perms: ["metrics:read", "audit:read"] },
};

export const ROLE_ORDER: AdminRole[] = ["super", "ops", "trust", "support", "content", "analyst"];
