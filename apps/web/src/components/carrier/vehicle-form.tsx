"use client";

import {
  formatVehicleNumber,
  isValidIndianMobile,
  isValidVehicleNumber,
  normalizeVehicleNumber,
} from "@tx/utils";
import { CircleCheck, FileText, Megaphone, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { ChoiceCard, Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { VEHICLE_TYPES, findVehicle } from "@/lib/data";
import { DRIVERS, type FleetVehicle, type VehicleStatus } from "@/lib/carrier-data";
import type { BodyType } from "@/lib/types";
import { VEHICLE_STATUS } from "./fleet-list";

const BODIES: BodyType[] = ["Open", "Closed", "Container"];
const PAPERS = [
  "Registration (RC)",
  "Insurance",
  "National permit",
  "Fitness certificate",
  "Pollution (PUC)",
];

export function VehicleForm({
  initial,
  ownTruck,
}: {
  initial: FleetVehicle | null;
  ownTruck?: boolean;
}) {
  const router = useRouter();
  const [v, setV] = useState({
    number: initial?.number ?? "",
    typeCode: initial?.typeCode ?? "ICV_20FT",
    body: initial?.body ?? ("Closed" as BodyType),
    ownership: initial?.ownership ?? ("Owned" as FleetVehicle["ownership"]),
    ownerName: initial?.ownerName ?? "",
    ownerPhone: "",
    status: initial?.status ?? ("free" as VehicleStatus),
    location: initial?.location ?? "",
    driverId: initial?.driverId ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof typeof v>(key: K, value: (typeof v)[K]) => {
    setSaved(false);
    setV((x) => ({ ...x, [key]: value }));
  };
  const numberOk = isValidVehicleNumber(v.number);
  const type = findVehicle(v.typeCode);

  function save(e: FormEvent) {
    e.preventDefault();
    if (!numberOk) return setError("Please enter a valid truck number, e.g. GJ 03 AB 1234.");
    if (v.ownership === "Attached" && !v.ownerName.trim())
      return setError("Please enter the truck owner's name.");
    if (v.ownership === "Attached" && v.ownerPhone && !isValidIndianMobile(v.ownerPhone))
      return setError("Please enter a valid 10-digit mobile number for the owner.");
    setError(null);
    if (!initial) return router.push(`/fleet?added=${normalizeVehicleNumber(v.number)}`);
    setSaved(true);
  }

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      <CityDatalist />
      <Card className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Truck number"
            htmlFor="number"
            hint={numberOk ? `✓ ${formatVehicleNumber(v.number)}` : "Example: GJ 03 AB 1234"}
          >
            <Input
              id="number"
              value={v.number}
              onChange={(e) => set("number", e.target.value.toUpperCase())}
              className="uppercase"
              autoCapitalize="characters"
              disabled={Boolean(initial)}
            />
          </Field>
          <Field
            label="Truck type"
            htmlFor="type"
            hint={type ? `Can carry up to ${type.capacityKg / 1000} tonnes` : undefined}
          >
            <Select id="type" value={v.typeCode} onChange={(e) => set("typeCode", e.target.value)}>
              {VEHICLE_TYPES.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <fieldset className="mt-5">
          <legend className="mb-1.5 text-sm font-semibold text-ink">Body</legend>
          <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
            {BODIES.map((b) => (
              <ChoiceCard
                key={b}
                checked={v.body === b}
                onSelect={() => set("body", b)}
                title={b}
              />
            ))}
          </div>
        </fieldset>
      </Card>

      {!ownTruck ? (
        <Card className="p-5 sm:p-6">
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-ink">Who owns this truck?</legend>
            <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
              <ChoiceCard
                checked={v.ownership === "Owned"}
                onSelect={() => set("ownership", "Owned")}
                title="Our own truck"
                description="Owned by the agency"
              />
              <ChoiceCard
                checked={v.ownership === "Attached"}
                onSelect={() => set("ownership", "Attached")}
                title="Attached truck"
                description="Owned by someone else, runs with us"
              />
            </div>
          </fieldset>
          {v.ownership === "Attached" ? (
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Owner's name" htmlFor="owner-name">
                <Input
                  id="owner-name"
                  value={v.ownerName}
                  onChange={(e) => set("ownerName", e.target.value)}
                />
              </Field>
              <Field label="Owner's mobile" htmlFor="owner-phone" optional>
                <Input
                  id="owner-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  value={v.ownerPhone}
                  onChange={(e) => set("ownerPhone", e.target.value)}
                />
              </Field>
            </div>
          ) : null}
          <Field label="Driver" htmlFor="driver" className="mt-5 sm:max-w-sm">
            <Select
              id="driver"
              value={v.driverId}
              onChange={(e) => set("driverId", e.target.value)}
            >
              <option value="">No driver yet</option>
              {DRIVERS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                  {d.vehicleId && d.vehicleId !== initial?.id ? " (has another truck)" : ""}
                </option>
              ))}
            </Select>
          </Field>
        </Card>
      ) : null}

      <Card className="p-5 sm:p-6">
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-ink">Status now</legend>
          <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(VEHICLE_STATUS) as VehicleStatus[]).map((s) => (
              <ChoiceCard
                key={s}
                checked={v.status === s}
                onSelect={() => set("status", s)}
                title={VEHICLE_STATUS[s].label}
              />
            ))}
          </div>
        </fieldset>
        <Field label="Where is it now?" htmlFor="location" className="mt-5 sm:max-w-sm" optional>
          <PlaceInput
            id="location"
            value={v.location}
            onChange={(e) => set("location", e.target.value)}
          />
        </Field>
      </Card>

      <Card>
        <CardHeader
          title="Truck papers"
          description="Upload and expiry reminders arrive in Phase 1.5"
        />
        <ul className="divide-y divide-line">
          {PAPERS.map((p) => (
            <li key={p} className="flex items-center gap-3 px-5 py-3">
              <FileText className="size-5 text-ink-muted" aria-hidden />
              <span className="flex-1 text-ink-soft">{p}</span>
              <Badge tone="neutral">Coming soon</Badge>
            </li>
          ))}
        </ul>
      </Card>

      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {saved ? (
        <Notice tone="success" icon={<CircleCheck />} title="Truck saved">
          {v.status === "free" ? (
            <>
              It is free now.{" "}
              <Link
                href={`/trucks/new?vehicle=${initial?.id ?? ""}`}
                className="font-semibold underline"
              >
                Post it as an empty truck
              </Link>{" "}
              to get loads.
            </>
          ) : (
            "Your changes are saved."
          )}
        </Notice>
      ) : null}

      <div className="flex flex-wrap justify-between gap-3">
        {initial && !ownTruck ? (
          <Button
            variant="ghost"
            className="text-danger hover:bg-danger-soft"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 /> Remove truck
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap gap-2">
          {initial && v.status === "free" ? (
            <ButtonLink href={`/trucks/new?vehicle=${initial.id}`} variant="outline" size="lg">
              <Megaphone /> Post as empty
            </ButtonLink>
          ) : null}
          <Button type="submit" size="lg">
            {initial ? "Save changes" : "Add truck"}
          </Button>
        </div>
      </div>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Remove this truck?"
      >
        <p className="text-ink-soft">
          {formatVehicleNumber(v.number)} will be removed from your fleet. Its posts will stop
          showing in search. Past bookings stay in your records.
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={() => setConfirmDelete(false)}>
            Keep it
          </Button>
          <Button
            variant="danger"
            onClick={() => router.push(`/fleet?removed=${initial?.id ?? ""}`)}
          >
            Yes, remove
          </Button>
        </div>
      </Dialog>
    </form>
  );
}
