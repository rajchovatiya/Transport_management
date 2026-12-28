"use client";

import {
  Bell,
  BellRing,
  CheckCheck,
  ClipboardList,
  IndianRupee,
  Inbox,
  Info,
  ShieldAlert,
  Star,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRole } from "@/components/app/role-context";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { cn } from "@/lib/cn";
import { NOTIFICATIONS, type AppNotification, type NotificationKind } from "@/lib/account-data";

const ICON: Record<NotificationKind, LucideIcon> = {
  quote: IndianRupee,
  enquiry: Inbox,
  booking: ClipboardList,
  alert: BellRing,
  review: Star,
  safety: ShieldAlert,
  system: Info,
};

const GROUPS: AppNotification["group"][] = ["Today", "Yesterday", "Earlier"];

/** S-69: everything that happened, newest first. */
export function NotificationsList() {
  const { role } = useRole();
  return <List key={role} initial={NOTIFICATIONS[role]} />;
}

function List({ initial }: { initial: AppNotification[] }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const unread = items.filter((n) => n.unread).length;
  const shown = items.filter((n) => tab === "all" || n.unread);
  const read = (id: string) =>
    setItems((list) => list.map((n) => (n.id === id ? { ...n, unread: false } : n)));

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Quotes, enquiries, booking updates and alerts. Choose what reaches WhatsApp and SMS in settings."
        action={
          <ButtonLink href="/settings/notifications" variant="outline">
            Notification settings
          </ButtonLink>
        }
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Show notifications"
          value={tab}
          onChange={setTab}
          options={[
            { value: "all", label: "All", count: items.length },
            { value: "unread", label: "Unread", count: unread },
          ]}
        />
        <Button
          variant="ghost"
          size="sm"
          disabled={unread === 0}
          onClick={() => setItems((list) => list.map((n) => ({ ...n, unread: false })))}
        >
          <CheckCheck /> Mark all as read
        </Button>
      </div>

      <div className="mt-5 space-y-6">
        {GROUPS.map((g) => {
          const inGroup = shown.filter((n) => n.group === g);
          if (!inGroup.length) return null;
          return (
            <section key={g} aria-labelledby={`grp-${g}`}>
              <h2 id={`grp-${g}`} className="mb-2 text-sm font-semibold text-ink-muted">
                {g}
              </h2>
              <Card>
                <ul className="divide-y divide-line">
                  {inGroup.map((n) => {
                    const Icon = ICON[n.kind];
                    return (
                      <li key={n.id}>
                        <Link
                          href={n.href}
                          onClick={() => read(n.id)}
                          className={cn(
                            "flex gap-3 px-5 py-4 hover:bg-slate-50",
                            n.unread && "bg-brand-50/40",
                          )}
                        >
                          <span
                            className={cn(
                              "flex size-10 shrink-0 items-center justify-center rounded-full",
                              n.kind === "safety"
                                ? "bg-warning-soft text-warning"
                                : "bg-brand-50 text-brand-700",
                            )}
                          >
                            <Icon className="size-5" aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-3">
                              <span
                                className={cn("text-ink", n.unread ? "font-bold" : "font-semibold")}
                              >
                                {n.title}
                              </span>
                              <span className="shrink-0 text-xs text-ink-muted">{n.when}</span>
                            </span>
                            <span className="mt-0.5 block text-sm text-ink-soft">{n.text}</span>
                          </span>
                          {n.unread ? (
                            <span className="mt-2 size-2.5 shrink-0 rounded-full bg-brand-600">
                              <span className="sr-only">Unread</span>
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </section>
          );
        })}
        {shown.length === 0 ? (
          <EmptyState
            icon={<Bell />}
            title="You are all caught up"
            text="New quotes, enquiries and booking updates will show up here."
          />
        ) : null}
      </div>
    </>
  );
}
