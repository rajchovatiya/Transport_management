"use client";

import { formatDate, formatWeight } from "@tx/utils";
import {
  ArrowRight,
  CircleCheck,
  Eye,
  Inbox,
  Package,
  Plus,
  Repeat,
  Send,
  Timer,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, PageHeader, StatCard } from "@/components/ui/misc";
import { AGENCY_STATS, FLEET_STATUS, MATCHING_LOADS, SAMPLE_ENQUIRIES } from "@/lib/mock";
import { EnquiryStatusBadge, QuickAction } from "./shared";

export function AgencyDashboard() {
  const [quoted, setQuoted] = useState<string[]>([]);
  const fleetTotal = FLEET_STATUS.reduce((sum, f) => sum + f.count, 0);

  return (
    <>
      <PageHeader
        title="Hello, Vikram"
        description="Bharat Roadlines · Rajkot. Here is what needs your attention today."
        action={
          <ButtonLink href="/trucks/new" size="lg">
            <Plus /> Post a truck
          </ButtonLink>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="New enquiries"
          value={AGENCY_STATS.newEnquiries}
          icon={<Inbox />}
          hint="Reply fast to win more loads"
        />
        <StatCard
          label="Trucks posted"
          value={AGENCY_STATS.liveTrucks}
          icon={<Truck />}
          tone="success"
          hint="Showing in search now"
        />
        <StatCard
          label="Regular routes"
          value={AGENCY_STATS.regularRoutes}
          icon={<Repeat />}
          hint="Weekly routes you run"
        />
        <StatCard
          label="Reply rate"
          value={`${AGENCY_STATS.replyRatePct}%`}
          icon={<Timer />}
          tone="accent"
          hint="Shown on your profile"
        />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <QuickAction
          href="/trucks/new"
          icon={<Truck />}
          title="Post an empty truck"
          text="Get loads for a free truck"
        />
        <QuickAction
          href="/routes/new"
          icon={<Repeat />}
          title="Add regular routes"
          text="Publish many routes at once"
        />
        <QuickAction
          href="/enquiries"
          icon={<Inbox />}
          title="Reply to enquiries"
          text={`${AGENCY_STATS.newEnquiries} waiting for you`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader
            title="Latest enquiries"
            description="Customers asking about your trucks"
            action={
              <Link
                href="/enquiries"
                className="text-sm font-semibold text-brand-700 hover:underline"
              >
                See all
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {SAMPLE_ENQUIRIES.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/enquiries?id=${e.id}`}
                  className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50"
                >
                  <Avatar name={e.customer} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold text-ink">
                      <span className="truncate">{e.customer}</span>
                      {e.unread > 0 ? (
                        <span
                          className="size-2 shrink-0 rounded-full bg-brand-600"
                          aria-label="Unread"
                        />
                      ) : null}
                    </p>
                    <p className="truncate text-sm text-ink-muted">
                      {e.from} → {e.to} · {formatDate(e.date)} · {formatWeight(e.weightKg)}
                    </p>
                  </div>
                  <EnquiryStatusBadge status={e.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-semibold text-ink">My trucks</h2>
            <p className="text-sm text-ink-muted">{fleetTotal} trucks in your fleet</p>
            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100">
              {FLEET_STATUS.map((f) => (
                <span
                  key={f.label}
                  className={
                    f.tone === "success"
                      ? "bg-success"
                      : f.tone === "brand"
                        ? "bg-brand-500"
                        : "bg-warning"
                  }
                  style={{ width: `${(f.count / fleetTotal) * 100}%` }}
                />
              ))}
            </div>
            <ul className="mt-4 space-y-2">
              {FLEET_STATUS.map((f) => (
                <li key={f.label} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-ink-soft">
                    <span
                      className={`size-2.5 rounded-full ${f.tone === "success" ? "bg-success" : f.tone === "brand" ? "bg-brand-500" : "bg-warning"}`}
                    />
                    {f.label}
                  </span>
                  <span className="tabular font-semibold text-ink">{f.count}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/fleet" variant="outline" full className="mt-4">
              Manage trucks <ArrowRight />
            </ButtonLink>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Eye className="size-5" aria-hidden />
              </span>
              <div>
                <p className="tabular text-xl font-bold text-ink">{AGENCY_STATS.profileViews}</p>
                <p className="text-sm text-ink-muted">people saw your profile this month</p>
              </div>
            </div>
            <ButtonLink href="/t/bharat-roadlines" variant="outline" full className="mt-4">
              View my public profile <ArrowRight />
            </ButtonLink>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Loads that match your trucks"
          description="Customers who posted loads from your area"
          action={
            <Link
              href="/find-loads"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              Find more
            </Link>
          }
        />
        <ul className="divide-y divide-line">
          {MATCHING_LOADS.map((load) => {
            const sent = quoted.includes(load.id);
            return (
              <li key={load.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-canvas text-ink-soft">
                  <Package className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">
                    {load.from} → {load.to}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {load.goods} · {formatWeight(load.weightKg)} · {load.vehicle} ·{" "}
                    {formatDate(load.date)}
                  </p>
                </div>
                {sent ? (
                  <Badge tone="success">
                    <CircleCheck aria-hidden /> Quote sent
                  </Badge>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setQuoted((q) => [...q, load.id])}
                  >
                    <Send /> Send quote
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
