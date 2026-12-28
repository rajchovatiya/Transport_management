"use client";

import { formatINR } from "@tx/utils";
import { CircleCheck, Eye, Inbox, Pencil, Plus, Repeat } from "lucide-react";
import { useState } from "react";
import { daysLabel } from "@/components/forms/day-picker";
import { RouteLine } from "@/components/listing/bits";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Notice, PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { Switch } from "@tx/ui/switch";
import { findVehicle } from "@/lib/data";
import { REGULAR_ROUTES } from "@/lib/carrier-data";

export function RoutesList({ deletedId }: { deletedId?: string }) {
  const deleted = REGULAR_ROUTES.find((r) => r.id === deletedId);
  const [routes, setRoutes] = useState(() => REGULAR_ROUTES.filter((r) => r.id !== deletedId));
  const [tab, setTab] = useState<"active" | "paused">("active");
  const shown = routes.filter((r) => (tab === "active" ? r.active : !r.active));

  return (
    <>
      <PageHeader
        title="Regular routes"
        description="Routes you run every week. They stay in search until you pause them."
        action={
          <ButtonLink href="/routes/new" size="lg">
            <Plus /> Add routes
          </ButtonLink>
        }
      />

      {deleted ? (
        <Notice tone="success" icon={<CircleCheck />} className="mb-5" title="Route deleted">
          {deleted.from} → {deleted.to} no longer shows in search.
        </Notice>
      ) : null}

      <Segmented
        label="Show routes"
        value={tab}
        onChange={setTab}
        options={[
          { value: "active", label: "Running", count: routes.filter((r) => r.active).length },
          { value: "paused", label: "Paused", count: routes.filter((r) => !r.active).length },
        ]}
      />

      <Card className="mt-5">
        {shown.length ? (
          <ul className="divide-y divide-line">
            {shown.map((r) => {
              const type = findVehicle(r.typeCode);
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <RouteLine stops={[r.from, ...r.via, r.to]} />
                    <p className="mt-1 text-sm text-ink-soft">
                      {daysLabel(r.days)} · {type?.short}, {r.body.toLowerCase()} ·{" "}
                      {r.rate ? formatINR(r.rate) : "Ask for price"}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-4" aria-hidden /> {r.views30d} views
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Inbox className="size-4" aria-hidden /> {r.enquiries30d} enquiries
                      </span>
                      <span>last 30 days</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={r.active}
                      onChange={(active) =>
                        setRoutes((list) => list.map((x) => (x.id === r.id ? { ...x, active } : x)))
                      }
                      aria-label={`${r.active ? "Pause" : "Run"} route ${r.from} to ${r.to}`}
                    />
                    <ButtonLink href={`/route/${r.id}`} variant="ghost" size="sm">
                      Public page
                    </ButtonLink>
                    <ButtonLink href={`/routes/${r.id}`} variant="outline" size="sm">
                      <Pencil /> Edit
                    </ButtonLink>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            icon={<Repeat />}
            title={tab === "active" ? "No running routes" : "No paused routes"}
            text={
              tab === "active"
                ? "Add the routes you run every week. Customers will find you on each one."
                : "Routes you pause show up here. Turn them on again any time."
            }
            action={
              tab === "active" ? (
                <ButtonLink href="/routes/new">
                  <Plus /> Add routes
                </ButtonLink>
              ) : undefined
            }
          />
        )}
      </Card>

      <Notice tone="info" className="mt-6" title="Customers on the way can find you too">
        A Rajkot → Delhi route via Jaipur also shows for customers searching Rajkot → Jaipur. Add
        the cities you pass through to get more enquiries.
      </Notice>
    </>
  );
}
