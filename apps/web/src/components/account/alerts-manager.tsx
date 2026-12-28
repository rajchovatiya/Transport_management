"use client";

import { BellRing, Plus, Search, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useRole } from "@/components/app/role-context";
import { RouteLine } from "@/components/listing/bits";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Field, Select } from "@tx/ui/field";
import { Notice, PageHeader } from "@tx/ui/misc";
import { Switch } from "@tx/ui/switch";
import { cn } from "@/lib/cn";
import { ALERTS, type SavedAlert } from "@/lib/account-data";
import { VEHICLE_TYPES, findCity, findVehicle } from "@/lib/data";

const CHANNELS: Array<{ key: keyof SavedAlert["channels"]; label: string }> = [
  { key: "whatsapp", label: "WhatsApp" },
  { key: "app", label: "In app" },
  { key: "email", label: "Email" },
];

/** S-32: saved searches. Customers get told about new trucks, carriers about new loads. */
export function AlertsManager({ from = "", to = "" }: { from?: string; to?: string }) {
  const { role } = useRole();
  const side = role === "customer" ? "customer" : "carrier";
  return <Manager key={side} side={side} initialFrom={from} initialTo={to} />;
}

function Manager({
  side,
  initialFrom,
  initialTo,
}: {
  side: "customer" | "carrier";
  initialFrom: string;
  initialTo: string;
}) {
  const [alerts, setAlerts] = useState(ALERTS[side]);
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [truck, setTruck] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const what = side === "customer" ? "trucks" : "loads";

  const update = (id: string, patch: Partial<SavedAlert>) =>
    setAlerts((list) => list.map((a) => (a.id === id ? { ...a, ...patch } : a)));

  function add(e: FormEvent) {
    e.preventDefault();
    const f = findCity(from)?.name;
    const t = to.trim() ? findCity(to)?.name : "";
    if (!f) return setError("Please choose a city from the list for “From”.");
    if (t === undefined)
      return setError("Please choose a city from the list for “To”, or leave it empty.");
    if (f === t) return setError("From and To cannot be the same city.");
    if (alerts.length >= 10)
      return setError("You can keep up to 10 alerts. Delete one to add another.");
    setAlerts((list) => [
      {
        id: `a${Date.now()}`,
        from: f,
        to: t,
        truck,
        channels: { whatsapp: true, email: false, app: true },
        active: true,
        matches7d: 0,
      },
      ...list,
    ]);
    setSaved(`${f} → ${t || "any city"}`);
    setError(null);
    setFrom("");
    setTo("");
    setTruck("");
  }

  return (
    <>
      <PageHeader
        title={side === "customer" ? "Truck alerts" : "Load alerts"}
        description={
          side === "customer"
            ? "Save a route and we tell you when a truck is posted on it. No need to search every day."
            : "Save a route and we tell you when a load is posted on it, so your trucks do not run empty."
        }
      />
      <CityDatalist />
      <Card className="mb-6">
        <CardHeader title="Add an alert" />
        <form
          onSubmit={add}
          className="grid gap-4 px-5 py-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
          noValidate
        >
          <Field label="From" htmlFor="al-from">
            <PlaceInput
              id="al-from"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="Morbi"
            />
          </Field>
          <Field label="To" htmlFor="al-to" optional>
            <PlaceInput
              id="al-to"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Any city"
            />
          </Field>
          <Field label="Truck" htmlFor="al-truck" optional>
            <Select id="al-truck" value={truck} onChange={(e) => setTruck(e.target.value)}>
              <option value="">Any truck</option>
              {VEHICLE_TYPES.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.short}
                </option>
              ))}
            </Select>
          </Field>
          <Button type="submit">
            <Plus /> Save alert
          </Button>
        </form>
        {error ? (
          <p className="px-5 pb-4 text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
      </Card>

      {saved ? (
        <Notice tone="success" className="mb-5" title={`Alert saved: ${saved}`}>
          You will get a WhatsApp message when new {what} match. Change channels below.
        </Notice>
      ) : null}

      <div className="space-y-4">
        {alerts.map((a) => (
          <Card key={a.id} className={cn("p-5", !a.active && "opacity-75")}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <RouteLine stops={[a.from, a.to || "Any city"]} />
                <p className="mt-1.5 text-sm text-ink-soft">
                  {a.truck ? findVehicle(a.truck)?.short : "Any truck"} · {a.matches7d} new {what}{" "}
                  in the last 7 days
                </p>
              </div>
              <Switch
                checked={a.active}
                onChange={(v) => update(a.id, { active: v })}
                aria-label={`Alert ${a.from} to ${a.to || "any city"} ${a.active ? "on" : "off"}`}
              />
            </div>
            <fieldset className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-sm">
              <legend className="sr-only">Send alerts by</legend>
              <span className="text-ink-muted">Send by:</span>
              {CHANNELS.map((c) => (
                <label
                  key={c.key}
                  className="inline-flex cursor-pointer items-center gap-2 text-ink-soft"
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-brand-600"
                    checked={a.channels[c.key]}
                    disabled={!a.active}
                    onChange={(e) =>
                      update(a.id, { channels: { ...a.channels, [c.key]: e.target.checked } })
                    }
                  />
                  {c.label}
                </label>
              ))}
              <span className="ml-auto flex gap-1">
                <ButtonLink
                  href={
                    side === "customer"
                      ? `/search?from=${a.from}${a.to ? `&to=${a.to}` : ""}`
                      : "/find-loads"
                  }
                  variant="ghost"
                  size="sm"
                >
                  <Search /> See matches
                </ButtonLink>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAlerts((list) => list.filter((x) => x.id !== a.id))}
                  aria-label={`Delete alert ${a.from} to ${a.to || "any city"}`}
                >
                  <Trash2 /> Delete
                </Button>
              </span>
            </fieldset>
          </Card>
        ))}
        {alerts.length === 0 ? (
          <EmptyState
            icon={<BellRing />}
            title="No alerts yet"
            text={`Add a route above and we will tell you about new ${what}.`}
          />
        ) : null}
      </div>
    </>
  );
}
