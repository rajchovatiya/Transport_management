"use client";

import { CircleCheck, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DayPicker, daysLabel } from "@/components/forms/day-picker";
import { RouteLine } from "@/components/listing/bits";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceCard, Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { Switch } from "@/components/ui/switch";
import { VEHICLE_TYPES, findCity } from "@/lib/data";
import type { RegularRouteRecord } from "@/lib/carrier-data";
import type { BodyType } from "@/lib/types";

const BODIES: BodyType[] = ["Open", "Closed", "Container"];

export function RouteEditForm({ initial }: { initial: RegularRouteRecord }) {
  const router = useRouter();
  const [route, setRoute] = useState({
    ...initial,
    rateText: initial.rate ? String(initial.rate) : "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof typeof route>(key: K, value: (typeof route)[K]) => {
    setSaved(false);
    setRoute((r) => ({ ...r, [key]: value }));
  };
  const name = (raw: string) => findCity(raw)?.name ?? raw.trim();
  const stops = [name(route.from), ...route.via.filter((v) => v.trim()).map(name), name(route.to)];

  function save(e: FormEvent) {
    e.preventDefault();
    if (!route.from.trim() || !route.to.trim())
      return setError("Please enter both start and end cities.");
    if (name(route.from).toLowerCase() === name(route.to).toLowerCase())
      return setError("Start and end city cannot be the same.");
    if (route.days.length === 0) return setError("Please choose at least one day.");
    if (route.rateText && !(Number(route.rateText) > 0))
      return setError("Please enter the rate in rupees, or leave it empty.");
    setError(null);
    setSaved(true);
  }

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      <CityDatalist />
      <Card className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Starts from" htmlFor="from">
            <PlaceInput
              id="from"
              value={route.from}
              onChange={(e) => set("from", e.target.value)}
            />
          </Field>
          <Field label="Goes to" htmlFor="to">
            <PlaceInput id="to" value={route.to} onChange={(e) => set("to", e.target.value)} />
          </Field>
        </div>
        <div className="mt-5">
          <p className="mb-1.5 text-sm font-semibold text-ink">
            Cities on the way <span className="font-normal text-ink-muted">(optional)</span>
          </p>
          <div className="grid gap-2">
            {route.via.map((v, i) => (
              <div key={i} className="flex gap-2">
                <div className="flex-1">
                  <PlaceInput
                    aria-label={`City on the way ${i + 1}`}
                    value={v}
                    onChange={(e) =>
                      set(
                        "via",
                        route.via.map((x, j) => (j === i ? e.target.value : x)),
                      )
                    }
                  />
                </div>
                <Button
                  variant="ghost"
                  className="h-12"
                  aria-label={`Remove ${v || "city"}`}
                  onClick={() =>
                    set(
                      "via",
                      route.via.filter((_, j) => j !== i),
                    )
                  }
                >
                  <X />
                </Button>
              </div>
            ))}
          </div>
          {route.via.length < 5 ? (
            <Button
              variant="secondary"
              size="sm"
              className="mt-2"
              onClick={() => set("via", [...route.via, ""])}
            >
              <Plus /> Add a city on the way
            </Button>
          ) : null}
        </div>
        <div className="mt-5 rounded-2xl bg-canvas p-4">
          <RouteLine stops={stops} />
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Truck" htmlFor="truck">
            <Select
              id="truck"
              value={route.typeCode}
              onChange={(e) => set("typeCode", e.target.value)}
            >
              {VEHICLE_TYPES.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Rate for full truck" htmlFor="rate" optional>
            <Input
              id="rate"
              inputMode="numeric"
              icon={<span className="text-base font-semibold">₹</span>}
              value={route.rateText}
              onChange={(e) => set("rateText", e.target.value.replace(/\D/g, ""))}
            />
          </Field>
        </div>
        <fieldset className="mt-5">
          <legend className="mb-1.5 text-sm font-semibold text-ink">Body</legend>
          <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
            {BODIES.map((b) => (
              <ChoiceCard
                key={b}
                checked={route.body === b}
                onSelect={() => set("body", b)}
                title={b}
              />
            ))}
          </div>
        </fieldset>
        <div className="mt-5">
          <p className="mb-1.5 text-sm font-semibold text-ink">Runs on</p>
          <DayPicker value={route.days} onChange={(days) => set("days", days)} />
          <p className="mt-2 text-sm text-ink-muted">{daysLabel(route.days)}</p>
        </div>
        <Field
          label="Can go extra distance for a load?"
          htmlFor="extra"
          className="mt-5 sm:max-w-sm"
        >
          <Select
            id="extra"
            value={route.maxExtraKm}
            onChange={(e) => set("maxExtraKm", Number(e.target.value))}
          >
            {[0, 50, 100, 150, 250].map((km) => (
              <option key={km} value={km}>
                {km === 0 ? "No, only this route" : `Yes, up to ${km} km extra`}
              </option>
            ))}
          </Select>
        </Field>
      </Card>

      <Card className="p-5 sm:p-6">
        <Switch
          checked={route.active}
          onChange={(active) => set("active", active)}
          label="Show this route in search"
          description={
            route.active ? "Customers can find it now." : "Paused. Customers can't see it."
          }
        />
      </Card>

      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {saved ? (
        <Notice tone="success" icon={<CircleCheck />} title="Route saved">
          Customers will see the changes in search right away.{" "}
          <Link href="/routes" className="font-semibold underline">
            Back to all routes
          </Link>
        </Notice>
      ) : null}

      <div className="flex flex-wrap justify-between gap-3">
        <Button
          variant="ghost"
          className="text-danger hover:bg-danger-soft"
          onClick={() => setConfirmDelete(true)}
        >
          <Trash2 /> Delete route
        </Button>
        <Button type="submit" size="lg">
          Save changes
        </Button>
      </div>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this route?"
      >
        <p className="text-ink-soft">
          {stops.join(" → ")} will be removed from search. You can pause it instead if you only stop
          for a few weeks.
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button
            variant="outline"
            onClick={() => {
              setConfirmDelete(false);
              set("active", false);
            }}
          >
            Pause instead
          </Button>
          <Button variant="danger" onClick={() => router.push(`/routes?deleted=${initial.id}`)}>
            Yes, delete
          </Button>
        </div>
      </Dialog>
    </form>
  );
}
