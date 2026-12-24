"use client";

import { formatVehicleNumber, isValidIndianMobile, maskIndianMobile } from "@tx/utils";
import { CircleCheck, MessageCircle, Pencil, Plus, Trash2, Truck, UserRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, Input, Select } from "@/components/ui/field";
import { Avatar, Notice, PageHeader } from "@/components/ui/misc";
import { findVehicle } from "@/lib/data";
import { AGENCY_VEHICLES, DRIVERS, findFleetVehicle, type FleetDriver } from "@/lib/carrier-data";

const INVITE_TEXT =
  "Bharat Roadlines added you as a driver on Transport Exchange. Log in with this mobile number to see your trips.";

type Draft = { id?: string; name: string; phone: string; vehicleId: string };

export function DriversList() {
  const [drivers, setDrivers] = useState<FleetDriver[]>(DRIVERS);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [removing, setRemoving] = useState<FleetDriver | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const truckLabel = (vehicleId?: string) => {
    const v = findFleetVehicle(vehicleId);
    return v ? `${formatVehicleNumber(v.number)} · ${findVehicle(v.typeCode)?.short}` : null;
  };

  function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim()) return setError("Please enter the driver's name.");
    if (!draft.id && !isValidIndianMobile(draft.phone))
      return setError("Please enter a valid 10-digit mobile number.");
    setError(null);
    // One truck has one driver: free the truck from anyone else.
    const release = (d: FleetDriver) =>
      draft.vehicleId && d.vehicleId === draft.vehicleId && d.id !== draft.id
        ? { ...d, vehicleId: undefined }
        : d;
    if (draft.id) {
      setDrivers((list) =>
        list
          .map(release)
          .map((d) =>
            d.id === draft.id
              ? { ...d, name: draft.name.trim(), vehicleId: draft.vehicleId || undefined }
              : d,
          ),
      );
      setNotice(`${draft.name.trim()} updated.`);
    } else {
      const added: FleetDriver = {
        id: `d-new-${drivers.length + 1}`,
        name: draft.name.trim(),
        phoneMasked: maskIndianMobile(draft.phone),
        vehicleId: draft.vehicleId || undefined,
        app: "invited",
        tripsDone: 0,
        since: "2026",
      };
      setDrivers((list) => [added, ...list.map(release)]);
      setNotice(`${added.name} added. We sent an SMS invite to ${added.phoneMasked}.`);
    }
    setDraft(null);
  }

  return (
    <>
      <PageHeader
        title="Drivers"
        description="Your drivers and the trucks they drive. Drivers see only their own trips."
        action={
          <Button size="lg" onClick={() => setDraft({ name: "", phone: "", vehicleId: "" })}>
            <Plus /> Add a driver
          </Button>
        }
      />

      {notice ? (
        <Notice tone="success" icon={<CircleCheck />} className="mb-5" title={notice} />
      ) : null}

      <Card>
        {drivers.length ? (
          <ul className="divide-y divide-line">
            {drivers.map((d) => {
              const truck = truckLabel(d.vehicleId);
              return (
                <li key={d.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <Avatar name={d.name} />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                      {d.name}
                      {d.app === "joined" ? (
                        <Badge tone="success">Using the app</Badge>
                      ) : (
                        <Badge tone="accent">Invite sent</Badge>
                      )}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {d.phoneMasked} · {d.tripsDone} trips · Since {d.since}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-ink-soft">
                      <Truck className="size-4 text-ink-muted" aria-hidden />{" "}
                      {truck ?? "No truck given"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {d.app === "invited" ? (
                      <ButtonLink
                        href={`https://wa.me/?text=${encodeURIComponent(INVITE_TEXT)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="whatsapp"
                        size="sm"
                      >
                        <MessageCircle /> Invite on WhatsApp
                      </ButtonLink>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setDraft({
                          id: d.id,
                          name: d.name,
                          phone: "",
                          vehicleId: d.vehicleId ?? "",
                        })
                      }
                    >
                      <Pencil /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${d.name}`}
                      onClick={() => setRemoving(d)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            icon={<UserRound />}
            title="No drivers yet"
            text="Add your drivers so they can see their trips and update the status."
          />
        )}
      </Card>

      <Notice tone="info" className="mt-6" title="Driving licence checks come next">
        Adding licence details, with checks and expiry reminders, arrives in Phase 1.5.
      </Notice>

      <Dialog
        open={draft !== null}
        onClose={() => setDraft(null)}
        title={draft?.id ? "Edit driver" : "Add a driver"}
      >
        {draft ? (
          <form onSubmit={save} noValidate className="grid gap-4">
            <Field label="Driver's name" htmlFor="driver-name">
              <Input
                id="driver-name"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            {!draft.id ? (
              <Field
                label="Mobile number"
                htmlFor="driver-phone"
                hint="We send an SMS invite. They log in with this number."
              >
                <Input
                  id="driver-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  value={draft.phone}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                />
              </Field>
            ) : null}
            <Field label="Truck" htmlFor="driver-truck" optional>
              <Select
                id="driver-truck"
                value={draft.vehicleId}
                onChange={(e) => setDraft({ ...draft, vehicleId: e.target.value })}
              >
                <option value="">No truck yet</option>
                {AGENCY_VEHICLES.map((v) => {
                  const current = drivers.find((d) => d.vehicleId === v.id && d.id !== draft.id);
                  return (
                    <option key={v.id} value={v.id}>
                      {formatVehicleNumber(v.number)} · {findVehicle(v.typeCode)?.short}
                      {current ? ` (now ${current.name})` : ""}
                    </option>
                  );
                })}
              </Select>
            </Field>
            {error ? (
              <p role="alert" className="text-sm font-medium text-danger">
                {error}
              </p>
            ) : null}
            <Button type="submit" size="lg" full>
              {draft.id ? "Save" : "Add and send invite"}
            </Button>
          </form>
        ) : null}
      </Dialog>

      <Dialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title="Remove this driver?"
      >
        {removing ? (
          <>
            <p className="text-ink-soft">
              {removing.name} will lose access to your trips. Past trips stay in your records.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => setRemoving(null)}>
                Keep
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setDrivers((list) => list.filter((d) => d.id !== removing.id));
                  setNotice(`${removing.name} removed.`);
                  setRemoving(null);
                }}
              >
                Yes, remove
              </Button>
            </div>
          </>
        ) : null}
      </Dialog>
    </>
  );
}
