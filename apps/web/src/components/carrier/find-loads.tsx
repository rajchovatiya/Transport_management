"use client";

import { formatWeight } from "@tx/utils";
import { House, MapPin, PackageSearch, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { useRole } from "@/components/app/role-context";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { SendQuoteDialog } from "@/components/listing/send-quote-dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Select } from "@/components/ui/field";
import { PageHeader } from "@/components/ui/misc";
import { Segmented } from "@/components/ui/segmented";
import { VEHICLE_TYPES, findCity, findVehicle } from "@/lib/data";
import {
  AGENCY_VEHICLES,
  LOAD_BOARD,
  detourKm,
  kmBetween,
  type BoardLoad,
} from "@/lib/carrier-data";
import type { Role } from "@/lib/types";
import { LoadRow } from "./load-row";

type Mode = "near" | "home";

const START: Record<
  "agency" | "driver",
  { mode: Mode; near: string; current: string; home: string; truck: string }
> = {
  agency: { mode: "near", near: "Rajkot", current: "Delhi", home: "Rajkot", truck: "" },
  driver: { mode: "home", near: "Delhi", current: "Delhi", home: "Rajkot", truck: "ICV_20FT" },
};

export function FindLoads() {
  const { role } = useRole();
  return <FindLoadsFor key={role} role={role} />;
}

function FindLoadsFor({ role }: { role: Role }) {
  const start = START[role === "driver" ? "driver" : "agency"];
  const [mode, setMode] = useState<Mode>(start.mode);
  const [near, setNear] = useState(start.near);
  const [radius, setRadius] = useState(150);
  const [current, setCurrent] = useState(start.current);
  const [home, setHome] = useState(start.home);
  const [truck, setTruck] = useState(start.truck);
  const [quoting, setQuoting] = useState<BoardLoad | null>(null);
  const [quoted, setQuoted] = useState<string[]>([]);

  const capacity = findVehicle(truck)?.capacityKg ?? Infinity;
  const nearCity = findCity(near)?.name;
  const currentCity = findCity(current)?.name;
  const homeCity = findCity(home)?.name;
  const ready =
    mode === "near"
      ? Boolean(nearCity)
      : Boolean(currentCity && homeCity && currentCity !== homeCity);

  const results = !ready
    ? []
    : LOAD_BOARD.filter((l) => l.weightKg <= capacity)
        .map((load) => ({
          load,
          km:
            mode === "near"
              ? kmBetween(nearCity!, load.from)
              : detourKm(currentCity!, homeCity!, load),
        }))
        .filter((r) =>
          mode === "near"
            ? r.km <= radius
            : r.km <= Math.max(120, kmBetween(currentCity!, homeCity!) * 0.15),
        )
        .sort((a, b) => a.km - b.km);

  const tagFor = (km: number) => {
    if (mode === "near")
      return km < 15 ? (
        <Badge tone="success">In {nearCity}</Badge>
      ) : (
        <Badge tone="brand">{km} km away</Badge>
      );
    return km < 30 ? (
      <Badge tone="success">
        <House aria-hidden /> On your way home
      </Badge>
    ) : (
      <Badge tone="accent">+{km} km extra</Badge>
    );
  };

  return (
    <>
      <PageHeader
        title="Find loads"
        description="Loads posted by customers. Send a quote to win the trip."
      />
      <CityDatalist />

      <Card className="p-5">
        <Segmented
          label="How to search"
          value={mode}
          onChange={setMode}
          options={[
            { value: "near", label: "Near a city" },
            { value: "home", label: "On my way home" },
          ]}
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mode === "near" ? (
            <>
              <Field label="Loads from" htmlFor="near-city" className="lg:col-span-2">
                <PlaceInput id="near-city" value={near} onChange={(e) => setNear(e.target.value)} />
              </Field>
              <Field label="Distance" htmlFor="radius">
                <Select
                  id="radius"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                >
                  {[50, 150, 300].map((km) => (
                    <option key={km} value={km}>
                      Within {km} km
                    </option>
                  ))}
                </Select>
              </Field>
            </>
          ) : (
            <>
              <Field label="I am now in" htmlFor="current-city">
                <PlaceInput
                  id="current-city"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                />
              </Field>
              <Field label="Going back to" htmlFor="home-city">
                <PlaceInput id="home-city" value={home} onChange={(e) => setHome(e.target.value)} />
              </Field>
            </>
          )}
          <Field
            label="My truck"
            htmlFor="truck"
            className={mode === "home" ? "lg:col-span-2" : undefined}
          >
            <Select id="truck" value={truck} onChange={(e) => setTruck(e.target.value)}>
              <option value="">Any truck</option>
              {VEHICLE_TYPES.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <p className="mt-3 flex items-start gap-2 text-sm text-ink-muted">
          {mode === "near" ? (
            <>
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> Shows loads that start near
              this city.
            </>
          ) : (
            <>
              <SlidersHorizontal className="mt-0.5 size-4 shrink-0" aria-hidden /> Shows loads you
              can carry on the way back, with the extra distance. No more empty return trips.
            </>
          )}
        </p>
      </Card>

      <div className="mt-6 mb-3 flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold text-ink">
          {ready
            ? `${results.length} ${results.length === 1 ? "load" : "loads"} found`
            : "Choose your cities"}
        </h2>
        {truck ? <p className="text-sm text-ink-muted">Up to {formatWeight(capacity)}</p> : null}
      </div>

      <Card>
        {results.length ? (
          <ul className="divide-y divide-line">
            {results.map(({ load, km }) => (
              <li key={load.id}>
                <LoadRow
                  load={load}
                  tag={tagFor(km)}
                  quoted={quoted.includes(load.id)}
                  onQuote={() => setQuoting(load)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<PackageSearch />}
            title={ready ? "No loads here right now" : "Enter cities from the list"}
            text={
              ready
                ? mode === "near"
                  ? "Try a bigger distance or another truck type. New loads come in every hour."
                  : "Try another truck type, or post your truck so customers can find you."
                : mode === "home"
                  ? "Choose where you are now and where you are going. They must be different cities."
                  : "Choose a city from the suggestions."
            }
          />
        )}
      </Card>

      <SendQuoteDialog
        open={quoting !== null}
        onClose={() => setQuoting(null)}
        suggested={quoting?.budget}
        vehicles={
          role === "agency" ? AGENCY_VEHICLES.filter((v) => v.status === "free") : undefined
        }
        summary={
          quoting
            ? `${quoting.from} → ${quoting.to} · ${quoting.goods} · ${formatWeight(quoting.weightKg)} · ${quoting.customer}`
            : undefined
        }
        onSend={() => {
          if (quoting) setQuoted((q) => [...q, quoting.id]);
          setQuoting(null);
        }}
      />
    </>
  );
}
