"use client";

import { formatINR } from "@tx/utils";
import { CircleCheck, Plus, Repeat, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { RouteLine } from "@/components/listing/bits";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { VEHICLE_TYPES, findCity, findVehicle } from "@/lib/data";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
type Day = (typeof DAYS)[number];

type Row = { key: number; to: string; via: string; vehicleType: string; rate: string; days: Day[] };

const START_ROWS: Row[] = [
  { key: 1, to: "Delhi", via: "", vehicleType: "MCV_24FT", rate: "42000", days: ["Mon", "Thu"] },
  { key: 2, to: "Mumbai", via: "", vehicleType: "ICV_20FT", rate: "24000", days: [...DAYS] },
  { key: 3, to: "Surat", via: "", vehicleType: "ICV_19FT", rate: "14000", days: ["Tue", "Fri"] },
  { key: 4, to: "Dehradun", via: "Delhi", vehicleType: "ICV_20FT", rate: "48000", days: ["Mon"] },
];

function daysLabel(days: Day[]): string {
  if (days.length === DAYS.length) return "Daily";
  return `Every ${DAYS.filter((d) => days.includes(d)).join(", ")}`;
}

export function RoutePublisher() {
  const [origin, setOrigin] = useState("Rajkot");
  const [rows, setRows] = useState<Row[]>(START_ROWS);
  const [nextKey, setNextKey] = useState(START_ROWS.length + 1);
  const [error, setError] = useState<string | null>(null);
  const [published, setPublished] = useState(false);

  const cityName = (raw: string) => findCity(raw)?.name ?? raw.trim();
  const update = (key: number, patch: Partial<Row>) =>
    setRows((list) => list.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const toggleDay = (row: Row, day: Day) =>
    update(row.key, {
      days: row.days.includes(day) ? row.days.filter((d) => d !== day) : [...row.days, day],
    });

  function publish(e: FormEvent) {
    e.preventDefault();
    if (!origin.trim()) return setError("Please enter the city your routes start from.");
    if (rows.length === 0) return setError("Please add at least one route.");
    for (const [i, r] of rows.entries()) {
      if (!r.to.trim()) return setError(`Route ${i + 1}: please enter the destination city.`);
      if (cityName(r.to).toLowerCase() === cityName(origin).toLowerCase())
        return setError(`Route ${i + 1}: destination cannot be the same as the start city.`);
      if (r.days.length === 0) return setError(`Route ${i + 1}: please choose at least one day.`);
    }
    setError(null);
    setPublished(true);
  }

  const stopsFor = (r: Row) => [
    cityName(origin),
    ...(r.via.trim() ? [cityName(r.via)] : []),
    cityName(r.to),
  ];

  if (published) {
    return (
      <Card className="p-6 sm:p-10">
        <div className="text-center">
          <CircleCheck className="mx-auto size-16 text-success" aria-hidden />
          <h2 className="mt-4 text-2xl font-bold text-ink">
            {rows.length} {rows.length === 1 ? "route" : "routes"} published
          </h2>
          <p className="mx-auto mt-2 max-w-md text-ink-muted">
            Customers searching these routes will see your agency. Customers in cities on the way
            can find you too.
          </p>
        </div>
        <ul className="mx-auto mt-6 max-w-xl divide-y divide-line rounded-2xl border border-line">
          {rows.map((r) => (
            <li key={r.key} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <RouteLine stops={stopsFor(r)} />
              <span className="text-sm text-ink-muted">
                {daysLabel(r.days)}
                {r.rate ? ` · ${formatINR(Number(r.rate))}` : ""}
              </span>
            </li>
          ))}
        </ul>
        <div className="mx-auto mt-6 grid max-w-md gap-2 sm:grid-cols-2">
          <ButtonLink href={`/search?from=${encodeURIComponent(cityName(origin))}&to=Delhi`}>
            See in search
          </ButtonLink>
          <Button variant="outline" onClick={() => setPublished(false)}>
            Edit routes
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={publish} noValidate>
      <CityDatalist />
      <Card className="p-5 sm:p-6">
        <Field label="All routes start from" htmlFor="origin" className="sm:max-w-sm">
          <PlaceInput id="origin" value={origin} onChange={(e) => setOrigin(e.target.value)} />
        </Field>
      </Card>

      <div className="mt-4 space-y-4">
        {rows.map((r, i) => (
          <Card key={r.key} className="p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                  {i + 1}
                </span>
                {origin.trim() && r.to.trim() ? stopsFor(r).join(" → ") : "New route"}
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setRows((list) => list.filter((x) => x.key !== r.key))}
                aria-label={`Remove route ${i + 1}`}
              >
                <Trash2 /> <span className="hidden sm:inline">Remove</span>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Going to" htmlFor={`to-${r.key}`}>
                <PlaceInput
                  id={`to-${r.key}`}
                  placeholder="e.g. Delhi"
                  value={r.to}
                  onChange={(e) => update(r.key, { to: e.target.value })}
                />
              </Field>
              <Field label="Via" htmlFor={`via-${r.key}`} optional>
                <PlaceInput
                  id={`via-${r.key}`}
                  placeholder="e.g. Jaipur"
                  value={r.via}
                  onChange={(e) => update(r.key, { via: e.target.value })}
                />
              </Field>
              <Field label="Truck" htmlFor={`vehicle-${r.key}`}>
                <Select
                  id={`vehicle-${r.key}`}
                  value={r.vehicleType}
                  onChange={(e) => update(r.key, { vehicleType: e.target.value })}
                >
                  {VEHICLE_TYPES.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.short}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Rate (full truck)" htmlFor={`rate-${r.key}`} optional>
                <Input
                  id={`rate-${r.key}`}
                  inputMode="numeric"
                  placeholder="e.g. 40000"
                  icon={<span className="text-base font-semibold">₹</span>}
                  value={r.rate}
                  onChange={(e) => update(r.key, { rate: e.target.value.replace(/\D/g, "") })}
                />
              </Field>
            </div>
            <div className="mt-4">
              <p className="mb-1.5 text-sm font-semibold text-ink">Runs on</p>
              <div className="flex flex-wrap gap-2">
                {DAYS.map((d) => {
                  const on = r.days.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleDay(r, d)}
                      className={cn(
                        "h-10 min-w-12 rounded-xl border px-3 text-sm font-semibold transition-colors",
                        on
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-line bg-white text-ink-soft hover:border-brand-300",
                      )}
                    >
                      {d}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() =>
                    update(r.key, { days: r.days.length === DAYS.length ? [] : [...DAYS] })
                  }
                  className="h-10 rounded-xl px-3 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                  {r.days.length === DAYS.length ? "Clear" : "Daily"}
                </button>
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                {r.days.length ? daysLabel(r.days) : "No days chosen"} ·{" "}
                {findVehicle(r.vehicleType)?.short}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <Button
        variant="secondary"
        size="lg"
        full
        className="mt-4 border-2 border-dashed border-brand-200"
        onClick={() => {
          setRows((list) => [
            ...list,
            { key: nextKey, to: "", via: "", vehicleType: "ICV_20FT", rate: "", days: [] },
          ]);
          setNextKey((k) => k + 1);
        }}
      >
        <Plus /> Add another route
      </Button>

      <Notice tone="info" icon={<Repeat />} className="mt-6" title="Regular routes stay live">
        Unlike a one-time truck post, regular routes show in search every week until you turn them
        off.
      </Notice>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex justify-end">
        <Button type="submit" size="lg">
          Publish {rows.length} {rows.length === 1 ? "route" : "routes"}
        </Button>
      </div>
    </form>
  );
}
