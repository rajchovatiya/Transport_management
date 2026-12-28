"use client";

import {
  ChartColumn,
  ClipboardList,
  Flag,
  Gavel,
  History,
  IndianRupee,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  Settings,
  ShieldBan,
  ShieldCheck,
  Truck,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@tx/ui/cn";
import { MODERATION, REPORTS } from "@/lib/data";
import { ROLES, ROLE_ORDER, type Permission } from "@/lib/roles";
import { AdminProvider, useAdmin } from "./admin-context";

type Item = { label: string; href: string; icon: LucideIcon; perm: Permission; badge?: number };
type Section = { title?: string; items: Item[] };

export const NAV: Section[] = [
  { items: [{ label: "Dashboard", href: "/", icon: ChartColumn, perm: "metrics:read" }] },
  {
    title: "People",
    items: [{ label: "Users & businesses", href: "/users", icon: Users, perm: "orgs:read" }],
  },
  {
    title: "Trust & safety",
    items: [
      {
        label: "Moderation queue",
        href: "/moderation",
        icon: ShieldCheck,
        perm: "listings:moderate",
        badge: MODERATION.length,
      },
      {
        label: "Reports",
        href: "/trust/reports",
        icon: Flag,
        perm: "trust:manage",
        badge: REPORTS.filter((r) => r.status !== "closed").length,
      },
      { label: "Blocklist", href: "/trust/blocklist", icon: ShieldBan, perm: "trust:manage" },
      { label: "Disputes", href: "/disputes", icon: Gavel, perm: "disputes:manage" },
    ],
  },
  {
    title: "Operations",
    items: [{ label: "Bookings", href: "/bookings", icon: ClipboardList, perm: "bookings:read" }],
  },
  {
    title: "Master data",
    items: [
      { label: "Places", href: "/master-data/places", icon: MapPin, perm: "masterdata:read" },
      {
        label: "Truck types",
        href: "/master-data/vehicle-types",
        icon: Truck,
        perm: "masterdata:read",
      },
      { label: "Goods", href: "/master-data/goods", icon: Package, perm: "masterdata:read" },
      {
        label: "Prices & diesel",
        href: "/master-data/pricing",
        icon: IndianRupee,
        perm: "masterdata:read",
      },
    ],
  },
  {
    title: "Platform",
    items: [
      { label: "Settings & switches", href: "/settings", icon: Settings, perm: "settings:write" },
      { label: "Staff & roles", href: "/staff", icon: UserCog, perm: "staff:manage" },
      { label: "Audit log", href: "/audit", icon: History, perm: "audit:read" },
    ],
  },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function Lookup({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const v = q.trim();
        if (!v) return;
        router.push(
          /^TX-/i.test(v)
            ? `/bookings?q=${encodeURIComponent(v)}`
            : `/users?q=${encodeURIComponent(v)}`,
        );
        onDone?.();
      }}
      className="relative"
    >
      <label htmlFor="lookup" className="sr-only">
        Look up a business, phone or booking number
      </label>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-brand-300"
        aria-hidden
      />
      <input
        id="lookup"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Name, phone, booking no."
        className="h-10 w-full rounded-xl border border-white/10 bg-white/10 pr-3 pl-9 text-sm text-white placeholder:text-brand-300 focus:bg-white/15 focus:outline-none"
      />
    </form>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { role, setRole, can } = useAdmin();
  return (
    <div className="flex h-full flex-col gap-5 p-4 text-brand-100">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5 px-2 pt-1">
        <span className="flex size-9 items-center justify-center rounded-xl bg-white text-brand-800">
          <ShieldCheck className="size-5" aria-hidden />
        </span>
        <span className="leading-tight">
          <span className="block font-bold text-white">Transport Exchange</span>
          <span className="block text-xs text-brand-300">Admin panel</span>
        </span>
      </Link>
      <Lookup onDone={onNavigate} />
      <nav aria-label="Admin" className="flex-1 space-y-5">
        {NAV.map((section, i) => {
          const items = section.items.filter((it) => can(it.perm));
          if (!items.length) return null;
          return (
            <div key={section.title ?? i}>
              {section.title ? (
                <p className="mb-1 px-3 text-xs font-semibold tracking-wide text-brand-300 uppercase">
                  {section.title}
                </p>
              ) : null}
              <ul className="space-y-0.5">
                {items.map((it) => {
                  const active = isActive(pathname, it.href);
                  return (
                    <li key={it.href}>
                      <Link
                        href={it.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium",
                          active
                            ? "bg-white text-brand-800"
                            : "text-brand-100 hover:bg-white/10 hover:text-white",
                        )}
                      >
                        <it.icon className="size-5 shrink-0" aria-hidden />
                        <span className="flex-1 truncate">{it.label}</span>
                        {it.badge ? (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-xs font-bold",
                              active ? "bg-brand-600 text-white" : "bg-accent text-brand-950",
                            )}
                          >
                            {it.badge}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="space-y-3 border-t border-white/10 pt-4">
        <div>
          <label
            htmlFor="preview-role"
            className="px-1 text-xs font-semibold tracking-wide text-brand-300 uppercase"
          >
            Preview as
          </label>
          <select
            id="preview-role"
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
            className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-brand-900 px-3 text-sm font-medium text-white"
          >
            {ROLE_ORDER.map((r) => (
              <option key={r} value={r}>
                {ROLES[r].label}
              </option>
            ))}
          </select>
        </div>
        <Link
          href="/login"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-brand-200 hover:bg-white/10"
        >
          <LogOut className="size-4" aria-hidden /> Log out
        </Link>
      </div>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="min-h-dvh bg-canvas">
      <p className="bg-accent px-4 py-1.5 text-center text-sm font-medium text-brand-950">
        Admin preview (F4). Sample data only. Nothing is saved. The real admin panel arrives in M6.
      </p>
      <div className="flex">
        <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 overflow-y-auto bg-brand-950 lg:block">
          <Sidebar />
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-brand-950 px-4 text-white lg:hidden">
            <span className="font-bold">Admin panel</span>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 hover:bg-white/10"
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </button>
          </header>
          <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
      </div>
      {open ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/60"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(20rem,85vw)] overflow-y-auto bg-brand-950">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-brand-200 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminProvider>
      <Shell>{children}</Shell>
    </AdminProvider>
  );
}
