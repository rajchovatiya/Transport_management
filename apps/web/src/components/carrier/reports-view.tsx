"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";
import { ColumnChart } from "@/components/charts/column-chart";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { REGULAR_ROUTES, REPORT_SUMMARY as S, WEEKLY_ACTIVITY } from "@/lib/carrier-data";

/** Stat tile: label · value · signed change vs the previous 30 days (green = good). */
function StatTile({
  label,
  value,
  change,
  upIsGood = true,
  suffix = "",
}: {
  label: string;
  value: number;
  change: number;
  upIsGood?: boolean;
  suffix?: string;
}) {
  const good = change === 0 ? null : change > 0 === upIsGood;
  const Arrow = change >= 0 ? ArrowUp : ArrowDown;
  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-card">
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <p className="mt-2 text-3xl font-bold text-ink">
        {value.toLocaleString("en-IN")}
        {suffix ? (
          <span className="ml-1 text-base font-semibold text-ink-soft">{suffix}</span>
        ) : null}
      </p>
      <p
        className={cn(
          "mt-1 inline-flex items-center gap-1 text-sm font-semibold",
          good === null ? "text-ink-muted" : good ? "text-success" : "text-danger",
        )}
      >
        <Arrow className="size-4" aria-hidden />
        {change > 0 ? "+" : change < 0 ? "−" : ""}
        {Math.abs(change).toLocaleString("en-IN")}
        {suffix ? ` ${suffix}` : "%"}
        <span className="font-normal text-ink-muted">vs previous 30 days</span>
      </p>
    </div>
  );
}

const pct = (now: number, before: number) => Math.round(((now - before) / before) * 100);

export function ReportsView() {
  const [table, setTable] = useState(false);
  const routes = REGULAR_ROUTES.filter((r) => r.active).sort(
    (a, b) => b.enquiries30d - a.enquiries30d,
  );
  const maxRoute = Math.max(1, ...routes.map((r) => r.enquiries30d));

  return (
    <>
      <PageHeader
        title="Reports"
        description="How your business is doing on Transport Exchange. Last 30 days."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Enquiries"
          value={S.enquiries}
          change={pct(S.enquiries, S.enquiriesPrev)}
        />
        <StatTile label="Bookings" value={S.bookings} change={pct(S.bookings, S.bookingsPrev)} />
        <StatTile
          label="Average reply time"
          value={S.replyMinutes}
          suffix="min"
          change={S.replyMinutes - S.replyMinutesPrev}
          upIsGood={false}
        />
        <StatTile
          label="Profile views"
          value={S.profileViews}
          change={pct(S.profileViews, S.profileViewsPrev)}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Enquiries per week"
            description="Customers who asked about your trucks or routes"
          />
          <div className="p-5">
            <ColumnChart
              data={WEEKLY_ACTIVITY.map((w) => ({ label: w.week, value: w.enquiries }))}
              unit="enquiries"
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Bookings per week" description="Quotes that customers accepted" />
          <div className="p-5">
            <ColumnChart
              data={WEEKLY_ACTIVITY.map((w) => ({ label: w.week, value: w.bookings }))}
              unit="bookings"
            />
          </div>
        </Card>
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setTable((t) => !t)}
          aria-expanded={table}
          className="text-sm font-semibold text-brand-700 hover:underline"
        >
          {table ? "Hide table" : "Show these numbers as a table"}
        </button>
        {table ? (
          <Card className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Enquiries and bookings per week</caption>
              <thead>
                <tr className="border-b border-line text-left text-ink-muted">
                  <th scope="col" className="px-5 py-2.5 font-semibold">
                    Week of
                  </th>
                  <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                    Enquiries
                  </th>
                  <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                    Bookings
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {WEEKLY_ACTIVITY.map((w) => (
                  <tr key={w.week}>
                    <th scope="row" className="px-5 py-2 text-left font-medium text-ink">
                      {w.week}
                    </th>
                    <td className="px-5 py-2 text-right tabular text-ink-soft">{w.enquiries}</td>
                    <td className="px-5 py-2 text-right tabular text-ink-soft">{w.bookings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        ) : null}
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Routes that bring the most enquiries"
          description="Your running regular routes, last 30 days"
        />
        <ul className="space-y-4 p-5">
          {routes.map((r) => (
            <li
              key={r.id}
              className="grid gap-1.5 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-ink">
                  {r.from} → {r.to}
                </p>
                <p className="text-xs text-ink-muted">{r.views30d.toLocaleString("en-IN")} views</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="block h-3 rounded-r-[4px] bg-brand-600"
                  style={{ width: `${Math.max(2, (r.enquiries30d / maxRoute) * 85)}%` }}
                  aria-hidden
                />
                <span className="text-sm font-semibold text-ink tabular">
                  {r.enquiries30d}
                  <span className="sr-only"> enquiries</span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
