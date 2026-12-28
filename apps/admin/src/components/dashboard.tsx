"use client";

import { AlertTriangle, CircleCheck, Scale, Table2, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { ColumnChart } from "@tx/ui/column-chart";
import { PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import {
  FUNNEL_30D,
  KPIS,
  LANE_HEALTH,
  SIGNUPS_14D,
  type LaneHealth,
  type Period,
} from "@/lib/data";
import { DataTable, Require } from "./bits";

const n = (v: number) => v.toLocaleString("en-IN");

function Tile({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: string;
  hint?: string;
  href?: string;
}) {
  const body = (
    <>
      <p className="text-sm text-ink-muted">{label}</p>
      <p className="tabular mt-1 text-2xl font-bold text-ink">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-ink-muted">{hint}</p> : null}
    </>
  );
  return href ? (
    <Link
      href={href}
      className="block rounded-card border border-line bg-white p-4 shadow-card hover:border-brand-300"
    >
      {body}
    </Link>
  ) : (
    <div className="rounded-card border border-line bg-white p-4 shadow-card">{body}</div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 text-sm font-semibold tracking-wide text-ink-muted uppercase">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
    </section>
  );
}

/** Supply vs demand on a lane: where to recruit carriers next. */
function laneStatus(l: LaneHealth) {
  if (l.zeroPct >= 15 || l.loads > l.trucks * 2)
    return { label: "Needs trucks", tone: "warning" as const, icon: AlertTriangle };
  if (l.trucks > l.loads * 3)
    return { label: "Needs loads", tone: "brand" as const, icon: TrendingUp };
  return { label: "Balanced", tone: "success" as const, icon: CircleCheck };
}

/** A-03 KPI dashboard and A-46 lane health (table version; the map comes in M6). */
export function Dashboard() {
  return (
    <Require perm="metrics:read">
      <Body />
    </Require>
  );
}

function Body() {
  const [period, setPeriod] = useState<Period>("7d");
  const [table, setTable] = useState(false);
  const k = KPIS[period];
  const sum = (key: string) => k[key] ?? 0;
  const first = FUNNEL_30D[0]?.value ?? 1;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="How the marketplace is doing. Numbers are sample data."
        action={
          <Segmented
            label="Time period"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "today", label: "Today" },
              { value: "7d", label: "7 days" },
              { value: "30d", label: "30 days" },
            ]}
          />
        }
      />

      <div className="space-y-6">
        <Group title="Users and supply">
          <Tile
            label="Total users"
            value={n(sum("users"))}
            hint={`${n(sum("signups"))} new in this period`}
            href="/users"
          />
          <Tile label="Agencies · Drivers" value={`${n(sum("agencies"))} · ${n(sum("drivers"))}`} />
          <Tile
            label="Live truck posts"
            value={n(sum("truckPosts"))}
            hint={`${sum("freshness")}% confirmed in last 48 h`}
          />
          <Tile label="Active regular routes" value={n(sum("routes"))} />
        </Group>
        <Group title="Demand and engagement">
          <Tile
            label="Searches"
            value={n(sum("searches"))}
            hint={`${n(sum("zeroResults"))} found nothing`}
          />
          <Tile label="Open load posts" value={n(sum("loads"))} />
          <Tile
            label="Enquiries"
            value={n(sum("enquiries"))}
            hint={`${sum("responseRate")}% replied`}
          />
          <Tile label="First reply (median)" value={`${sum("firstReplyMin")} min`} />
        </Group>
        <Group title="Bookings and trust">
          <Tile
            label="Bookings created"
            value={n(sum("bookings"))}
            hint={`${n(sum("completed"))} delivered · ${n(sum("cancelled"))} cancelled`}
            href="/bookings"
          />
          <Tile label="Disputes opened" value={n(sum("disputed"))} href="/disputes" />
          <Tile label="Reports received" value={n(sum("reports"))} href="/trust/reports" />
          <Tile
            label="Suspended accounts"
            value={n(sum("suspended"))}
            href="/users?status=suspended"
          />
        </Group>

        <div className="grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader
              title="New sign-ups per day"
              description="Last 14 days, all account types"
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setTable((t) => !t)}
                  aria-pressed={table}
                >
                  <Table2 /> {table ? "Show chart" : "Show table"}
                </Button>
              }
            />
            <div className="p-5">
              {table ? (
                <table className="w-full text-sm">
                  <caption className="sr-only">New sign-ups per day</caption>
                  <thead>
                    <tr className="text-left text-ink-muted">
                      <th scope="col" className="py-1.5 font-semibold">
                        Day
                      </th>
                      <th scope="col" className="py-1.5 text-right font-semibold">
                        Sign-ups
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {SIGNUPS_14D.map((d) => (
                      <tr key={d.label}>
                        <td className="py-1.5 text-ink-soft">{d.label}</td>
                        <td className="tabular py-1.5 text-right font-medium text-ink">
                          {d.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <ColumnChart data={SIGNUPS_14D} unit="sign-ups" />
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="From search to booking"
              description="Last 30 days. Each step as a share of searches."
            />
            <ol className="space-y-3 p-5">
              {FUNNEL_30D.map((s, i) => {
                const pct = (s.value / first) * 100;
                const prev = i > 0 ? FUNNEL_30D[i - 1]?.value : undefined;
                return (
                  <li key={s.step}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium text-ink">{s.step}</span>
                      <span className="tabular text-ink-soft">
                        {n(s.value)}
                        {prev ? (
                          <span className="text-ink-muted">
                            {" "}
                            · {Math.round((s.value / prev) * 100)}% of previous
                          </span>
                        ) : null}
                      </span>
                    </div>
                    <div className="mt-1 h-3 rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-brand-600"
                        style={{ width: `${Math.max(pct, 1.5)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <section aria-labelledby="lanes">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="lanes" className="text-lg font-semibold text-ink">
                Route health
              </h2>
              <p className="text-sm text-ink-muted">
                Supply against demand on busy routes, last 7 days. Recruit transporters where trucks
                are short.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm text-ink-muted">
              <Scale className="size-4" aria-hidden /> Map view arrives in M6
            </span>
          </div>
          <DataTable
            caption="Route health"
            head={[
              { label: "Route" },
              { label: "Searches", align: "right" },
              { label: "Trucks", align: "right" },
              { label: "Loads", align: "right" },
              { label: "Found nothing", align: "right" },
              { label: "Status" },
            ]}
          >
            {[...LANE_HEALTH]
              .sort((a, b) => b.zeroPct - a.zeroPct)
              .map((l) => {
                const st = laneStatus(l);
                return (
                  <tr key={`${l.from}-${l.to}`}>
                    <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
                      {l.from} → {l.to}
                    </th>
                    <td className="tabular px-4 py-3 text-right text-ink-soft">{n(l.searches)}</td>
                    <td className="tabular px-4 py-3 text-right text-ink-soft">{l.trucks}</td>
                    <td className="tabular px-4 py-3 text-right text-ink-soft">{l.loads}</td>
                    <td className="tabular px-4 py-3 text-right text-ink-soft">{l.zeroPct}%</td>
                    <td className="px-4 py-3">
                      <Badge tone={st.tone}>
                        <st.icon aria-hidden /> {st.label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
          </DataTable>
        </section>
      </div>
    </>
  );
}
