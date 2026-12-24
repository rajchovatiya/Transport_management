"use client";

import { formatVehicleNumber, normalizeVehicleNumber } from "@tx/utils";
import { MapPin, Megaphone, Pencil, Plus, Search, Truck, UserRound } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/field";
import { Notice, PageHeader } from "@/components/ui/misc";
import { Segmented } from "@/components/ui/segmented";
import { findVehicle } from "@/lib/data";
import { AGENCY_VEHICLES, findFleetDriver, type VehicleStatus } from "@/lib/carrier-data";

export const VEHICLE_STATUS: Record<
  VehicleStatus,
  { label: string; tone: "success" | "brand" | "warning" }
> = {
  free: { label: "Free", tone: "success" },
  trip: { label: "On a trip", tone: "brand" },
  repair: { label: "In repair", tone: "warning" },
};

type Tab = "all" | VehicleStatus;

export function FleetList({ added, removed }: { added?: string; removed?: string }) {
  const removedTruck = AGENCY_VEHICLES.find((v) => v.id === removed);
  const vehicles = AGENCY_VEHICLES.filter((v) => v.id !== removed);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const q = normalizeVehicleNumber(query);
  const count = (t: Tab) => vehicles.filter((v) => t === "all" || v.status === t).length;
  const shown = vehicles.filter(
    (v) => (tab === "all" || v.status === tab) && (!q || v.number.includes(q)),
  );

  return (
    <>
      <PageHeader
        title="Trucks"
        description="All trucks you run: your own and attached trucks. Keep their status up to date."
        action={
          <ButtonLink href="/fleet/new" size="lg">
            <Plus /> Add a truck
          </ButtonLink>
        }
      />
      {added ? (
        <Notice tone="success" className="mb-5" title={`${formatVehicleNumber(added)} added`}>
          You can post it as an empty truck whenever it is free.
        </Notice>
      ) : null}
      {removedTruck ? (
        <Notice
          tone="success"
          className="mb-5"
          title={`${formatVehicleNumber(removedTruck.number)} removed`}
        >
          Its posts no longer show in search. Past bookings stay in your records.
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Show trucks"
          value={tab}
          onChange={setTab}
          options={[
            { value: "all", label: "All", count: count("all") },
            { value: "free", label: "Free", count: count("free") },
            { value: "trip", label: "On a trip", count: count("trip") },
            { value: "repair", label: "In repair", count: count("repair") },
          ]}
        />
        <div className="w-full sm:w-64">
          <Input
            icon={<Search />}
            aria-label="Search by truck number"
            placeholder="Search truck number"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-11"
          />
        </div>
      </div>

      <Card className="mt-5">
        {shown.length ? (
          <ul className="divide-y divide-line">
            {shown.map((v) => {
              const type = findVehicle(v.typeCode);
              const driver = findFleetDriver(v.driverId);
              const status = VEHICLE_STATUS[v.status];
              return (
                <li key={v.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink-soft">
                    <Truck className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[15px] font-bold tracking-wide text-ink">
                        {formatVehicleNumber(v.number)}
                      </span>
                      <Badge tone={status.tone}>{status.label}</Badge>
                      {v.ownership === "Attached" ? (
                        <Badge tone="neutral" title={`Owner: ${v.ownerName}`}>
                          Attached
                        </Badge>
                      ) : null}
                    </p>
                    <p className="mt-0.5 text-sm text-ink-soft">
                      {type?.short} · {v.body} · {v.tripsThisMonth} trips this month
                    </p>
                    <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" aria-hidden /> {v.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <UserRound className="size-3.5" aria-hidden /> {driver?.name ?? "No driver"}
                      </span>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {v.status === "free" ? (
                      <ButtonLink
                        href={`/trucks/new?vehicle=${v.id}`}
                        variant="secondary"
                        size="sm"
                      >
                        <Megaphone /> Post as empty
                      </ButtonLink>
                    ) : null}
                    <ButtonLink href={`/fleet/${v.id}`} variant="outline" size="sm">
                      <Pencil /> Edit
                    </ButtonLink>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            icon={<Truck />}
            title="No trucks found"
            text={query ? "Check the truck number and try again." : "No trucks with this status."}
          />
        )}
      </Card>

      <Notice tone="info" className="mt-6" title="Truck papers come next">
        Uploading RC, insurance, permit and fitness papers (with expiry reminders) arrives in Phase
        1.5.
      </Notice>
    </>
  );
}
