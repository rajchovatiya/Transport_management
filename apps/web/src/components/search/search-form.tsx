"use client";

import { istDateString } from "@tx/utils";
import { ArrowUpDown, Calendar, Search, Truck, Weight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { VEHICLE_TYPES, findCity } from "@/lib/data";
import { toSearchParams } from "@/lib/search";
import type { SearchQuery } from "@/lib/types";
import { CityDatalist, PlaceInput } from "./place-input";

type Props = {
  initial?: Partial<SearchQuery>;
  layout?: "stacked" | "wide";
  className?: string;
};

export function SearchForm({ initial, layout = "stacked", className }: Props) {
  const router = useRouter();
  const [from, setFrom] = useState(initial?.from ?? "");
  const [to, setTo] = useState(initial?.to ?? "");
  const [date, setDate] = useState(initial?.date ?? istDateString(2));
  const [weight, setWeight] = useState(String(initial?.weightKg ?? 2000));
  const [vehicle, setVehicle] = useState(initial?.vehicle ?? "");
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return setError("Please enter both cities.");
    if (from.trim().toLowerCase() === to.trim().toLowerCase())
      return setError("Pickup and destination cannot be the same city.");
    setError(null);
    const query: SearchQuery = {
      from: findCity(from)?.name ?? from.trim(),
      to: findCity(to)?.name ?? to.trim(),
      date,
      weightKg: Math.max(1, Number(weight) || 0),
      vehicle: vehicle || undefined,
    };
    router.push(`/search?${toSearchParams(query)}`);
  }

  const wide = layout === "wide";

  return (
    <form onSubmit={submit} className={cn("relative", className)} noValidate>
      <CityDatalist />
      <div className={cn("grid gap-3", wide && "lg:grid-cols-[1fr_auto_1fr]")}>
        <Field label="From (pickup city)" htmlFor="from">
          <PlaceInput
            id="from"
            name="from"
            placeholder="e.g. Rajkot"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            required
          />
        </Field>
        <div className={cn("flex justify-center", wide ? "lg:items-end lg:pb-1.5" : "-my-2")}>
          <button
            type="button"
            onClick={() => {
              setFrom(to);
              setTo(from);
            }}
            className="z-10 flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink-muted shadow-sm hover:border-brand-300 hover:text-brand-700"
            aria-label="Swap pickup and destination"
            title="Swap cities"
          >
            <ArrowUpDown className={cn("size-4", wide && "lg:rotate-90")} />
          </button>
        </div>
        <Field label="To (destination city)" htmlFor="to">
          <PlaceInput
            id="to"
            name="to"
            placeholder="e.g. Delhi"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            required
          />
        </Field>
      </div>

      <div
        className={cn(
          "mt-3 grid gap-3 sm:grid-cols-3",
          wide && "lg:grid-cols-[1fr_1fr_1.3fr_auto]",
        )}
      >
        <Field label="Date" htmlFor="date">
          <Input
            id="date"
            type="date"
            icon={<Calendar />}
            value={date}
            min={istDateString(0)}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        <Field label="Weight (kg)" htmlFor="weight">
          <Input
            id="weight"
            type="number"
            inputMode="numeric"
            min={1}
            step={100}
            icon={<Weight />}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
          />
        </Field>
        <Field label="Truck type" htmlFor="vehicle">
          <Select id="vehicle" value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
            <option value="">Any truck that fits</option>
            {VEHICLE_TYPES.map((v) => (
              <option key={v.code} value={v.code}>
                {v.name}
              </option>
            ))}
          </Select>
        </Field>
        {wide ? (
          <div className="flex items-end">
            <Button type="submit" size="lg" full>
              <Search /> Search
            </Button>
          </div>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}

      {!wide ? (
        <Button type="submit" size="lg" full className="mt-4">
          <Truck /> Search trucks
        </Button>
      ) : null}
    </form>
  );
}
