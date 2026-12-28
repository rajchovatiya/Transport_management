"use client";

import {
  ArrowLeft,
  Bell,
  BellRing,
  Building2,
  ChartColumn,
  ClipboardList,
  Gift,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  Megaphone,
  Menu,
  Navigation,
  Package,
  PackageSearch,
  Plus,
  Repeat,
  Search,
  Settings,
  Truck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/site/logo";
import { PreviewBanner } from "@/components/site/preview-banner";
import { ButtonLink } from "@tx/ui/button";
import { Avatar } from "@tx/ui/misc";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/types";
import { NOTIFICATIONS } from "@/lib/account-data";
import { OfflineBanner } from "./offline-banner";
import { ROLE_LABEL, RoleProvider, useRole } from "./role-context";

type NavItem = { label: string; icon: LucideIcon; href?: string; badge?: number };
type NavSection = { title?: string; items: NavItem[] };

/** The one main action for each account type, shown as a big button above the menu. */
const PRIMARY: Record<Role, { label: string; href: string }> = {
  agency: { label: "Post a truck", href: "/trucks/new" },
  driver: { label: "Post my truck", href: "/trucks/new" },
  customer: { label: "Post a load", href: "/loads/new" },
};

const unread = (role: Role) => NOTIFICATIONS[role].filter((n) => n.unread).length;

const accountSection = (role: Role): NavSection => ({
  title: "Account",
  items: [
    { label: "Notifications", icon: Bell, href: "/notifications", badge: unread(role) },
    {
      label: role === "customer" ? "Truck alerts" : "Load alerts",
      icon: BellRing,
      href: "/alerts",
    },
    { label: "Settings", icon: Settings, href: "/settings" },
    { label: "Invite friends", icon: Gift, href: "/refer" },
  ],
});

const NAV: Record<Role, NavSection[]> = {
  agency: [
    {
      items: [
        { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { label: "Enquiries", icon: Inbox, href: "/enquiries", badge: 6 },
        { label: "Find loads", icon: PackageSearch, href: "/find-loads" },
        { label: "Bookings", icon: ClipboardList, href: "/bookings", badge: 1 },
      ],
    },
    {
      title: "My listings",
      items: [
        { label: "Truck posts", icon: Megaphone, href: "/posts" },
        { label: "Regular routes", icon: Repeat, href: "/routes" },
        { label: "Rate cards", icon: IndianRupee, href: "/rates" },
      ],
    },
    {
      title: "My business",
      items: [
        { label: "Trucks", icon: Truck, href: "/fleet" },
        { label: "Drivers", icon: UserRound, href: "/drivers" },
        { label: "Team", icon: Users, href: "/team" },
        { label: "Reports", icon: ChartColumn, href: "/reports" },
        { label: "Business profile", icon: Building2, href: "/profile" },
      ],
    },
    accountSection("agency"),
  ],
  driver: [
    {
      items: [
        { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { label: "Current trip", icon: Navigation, href: "/trip" },
        { label: "Enquiries", icon: Inbox, href: "/enquiries", badge: 2 },
        { label: "Find loads", icon: PackageSearch, href: "/find-loads" },
        { label: "Bookings", icon: ClipboardList, href: "/bookings" },
      ],
    },
    {
      title: "My truck",
      items: [
        { label: "Truck posts", icon: Megaphone, href: "/posts" },
        { label: "Truck details", icon: Truck, href: "/fleet/v-ravi" },
        { label: "My profile", icon: UserRound, href: "/profile" },
      ],
    },
    accountSection("driver"),
  ],
  customer: [
    {
      items: [
        { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { label: "Find trucks", icon: Search, href: "/search" },
        { label: "My loads", icon: Package, href: "/loads" },
        { label: "Enquiries", icon: Inbox, href: "/enquiries", badge: 1 },
        { label: "Bookings", icon: ClipboardList, href: "/bookings" },
      ],
    },
    accountSection("customer"),
  ],
};

const USER: Record<Role, { name: string; sub: string }> = {
  agency: { name: "Vikram", sub: "Bharat Roadlines" },
  driver: { name: "Ravi K.", sub: "GJ 03 CD 5678 · 20 ft" },
  customer: { name: "Meena", sub: "Patel Ceramics" },
};

function RoleSwitcher() {
  const { role, setRole } = useRole();
  return (
    <div className="rounded-2xl bg-canvas p-3">
      <p className="px-1 text-xs font-semibold tracking-wide text-ink-muted uppercase">
        Preview as
      </p>
      <div
        className="mt-2 grid grid-cols-3 gap-1"
        role="radiogroup"
        aria-label="Preview dashboard as"
      >
        {(["customer", "agency", "driver"] as Role[]).map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={role === r}
            onClick={() => setRole(r)}
            className={cn(
              "rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors",
              role === r ? "bg-brand-600 text-white shadow-sm" : "text-ink-soft hover:bg-white",
            )}
          >
            {r === "agency" ? "Agency" : r === "driver" ? "Driver" : "Customer"}
          </button>
        ))}
      </div>
    </div>
  );
}

function NavLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = item.href ? pathname === item.href || pathname.startsWith(`${item.href}/`) : false;
  const body = (
    <>
      <item.icon className="size-5 shrink-0" aria-hidden />
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge ? (
        <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-bold text-white">
          {item.badge}
        </span>
      ) : null}
      {!item.href ? (
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-ink-muted">
          Soon
        </span>
      ) : null}
    </>
  );
  return (
    <li>
      {item.href ? (
        <Link
          href={item.href}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium transition-colors",
            active
              ? "bg-brand-50 text-brand-700"
              : "text-ink-soft hover:bg-slate-50 hover:text-ink",
          )}
          aria-current={active ? "page" : undefined}
        >
          {body}
        </Link>
      ) : (
        <span
          className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-medium text-ink-muted/70"
          title="Coming in a later stage"
        >
          {body}
        </span>
      )}
    </li>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { role } = useRole();
  const pathname = usePathname();
  const user = USER[role];

  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <Logo className="px-2 pt-1" />
      <RoleSwitcher />
      <ButtonLink href={PRIMARY[role].href} onClick={onNavigate} full>
        <Plus /> {PRIMARY[role].label}
      </ButtonLink>
      <nav aria-label="Dashboard" className="flex-1 space-y-5">
        {NAV[role].map((section, si) => (
          <div key={section.title ?? si}>
            {section.title ? (
              <p className="mb-1 px-3 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                {section.title}
              </p>
            ) : null}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink key={item.label} item={item} pathname={pathname} onNavigate={onNavigate} />
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="space-y-3 border-t border-line pt-4">
        <div className="flex items-center gap-3 px-1">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-ink-muted">
              {ROLE_LABEL[role]} · {user.sub}
            </p>
          </div>
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-ink-soft hover:bg-slate-50"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back to website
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
    <div className="min-h-dvh bg-canvas print:bg-white">
      <div className="print:hidden">
        <PreviewBanner />
      </div>
      <div className="flex">
        <aside className="sticky top-0 hidden h-dvh w-72 print:hidden shrink-0 overflow-y-auto border-r border-line bg-white lg:block">
          <SidebarContent />
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden print:hidden">
            <Logo />
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-ink hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </button>
          </header>
          <OfflineBanner />
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8 print:max-w-none print:p-0">
            {children}
          </main>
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
            className="absolute inset-0 bg-slate-900/50"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(20rem,85vw)] overflow-y-auto bg-white shadow-raised">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1.5 text-ink-muted hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <RoleProvider>
      <Shell>{children}</Shell>
    </RoleProvider>
  );
}
