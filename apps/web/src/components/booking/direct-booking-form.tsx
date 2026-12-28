"use client";

import { formatVehicleNumber, isValidIndianMobile, istDateString } from "@tx/utils";
import { CircleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useRole } from "@/components/app/role-context";
import { RoleGate } from "@/components/app/role-gate";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Field, Input, Select, Textarea } from "@tx/ui/field";
import { Notice, PageHeader } from "@tx/ui/misc";
import { AGENCY_VEHICLES, driverForVehicle } from "@/lib/carrier-data";
import { GOODS_CATEGORIES, findCity, findVehicle } from "@/lib/data";

/** S-60: a booking agreed on the phone with a regular customer, so it is tracked like the rest. */
export function DirectBookingForm() {
  return (
    <RoleGate allow={["agency", "driver"]} title="Add a phone booking">
      <FormBody />
    </RoleGate>
  );
}

function FormBody() {
  const { role } = useRole();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [f, setF] = useState({
    customer: "",
    phone: "",
    from: "",
    to: "",
    date: istDateString(1),
    goods: GOODS_CATEGORIES[0] ?? "",
    weightKg: "",
    vehicleId: AGENCY_VEHICLES.find((v) => v.status === "free")?.id ?? "",
    amount: "",
    advance: "",
    notes: "",
  });
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const city = (raw: string) => findCity(raw)?.name ?? raw.trim();

  function submit(e: FormEvent) {
    e.preventDefault();
    if (f.customer.trim().length < 2) return setError("Please enter the customer or company name.");
    if (!isValidIndianMobile(f.phone)) return setError("Please enter a 10-digit mobile number.");
    if (!f.from.trim() || !f.to.trim()) return setError("Please enter the pickup and drop cities.");
    if (city(f.from).toLowerCase() === city(f.to).toLowerCase())
      return setError("Pickup and drop cannot be the same city.");
    if (!(Number(f.weightKg) > 0)) return setError("Please enter the weight in kg.");
    if (!(Number(f.amount) > 0)) return setError("Please enter the agreed price.");
    if (Number(f.advance) > Number(f.amount))
      return setError("Advance cannot be more than the agreed price.");
    router.push(`/bookings?added=${encodeURIComponent(f.customer.trim())}`);
  }

  return (
    <>
      <PageHeader
        title="Add a phone booking"
        description="Got a load on the phone? Add it here so you get the LR, status updates and a record of payment."
      />
      <CityDatalist />
      <Card className="max-w-2xl p-5 sm:p-6">
        <form onSubmit={submit} className="grid gap-5" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Customer name" htmlFor="db-customer">
              <Input
                id="db-customer"
                value={f.customer}
                onChange={(e) => set("customer", e.target.value)}
                placeholder="Shreeji Engineering"
              />
            </Field>
            <Field
              label="Customer mobile"
              htmlFor="db-phone"
              hint="They get the booking details on WhatsApp."
            >
              <Input
                id="db-phone"
                type="tel"
                inputMode="numeric"
                value={f.phone}
                onChange={(e) => set("phone", e.target.value)}
                placeholder="98765 43210"
              />
            </Field>
            <Field label="Pickup city" htmlFor="db-from">
              <PlaceInput
                id="db-from"
                value={f.from}
                onChange={(e) => set("from", e.target.value)}
                placeholder="Rajkot"
              />
            </Field>
            <Field label="Drop city" htmlFor="db-to">
              <PlaceInput
                id="db-to"
                value={f.to}
                onChange={(e) => set("to", e.target.value)}
                placeholder="Mumbai"
              />
            </Field>
            <Field label="Pickup date" htmlFor="db-date">
              <Input
                id="db-date"
                type="date"
                min={istDateString(-7)}
                value={f.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </Field>
            <Field label="Goods" htmlFor="db-goods">
              <Select id="db-goods" value={f.goods} onChange={(e) => set("goods", e.target.value)}>
                {GOODS_CATEGORIES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </Select>
            </Field>
            <Field label="Weight (kg)" htmlFor="db-weight">
              <Input
                id="db-weight"
                inputMode="numeric"
                value={f.weightKg}
                onChange={(e) => set("weightKg", e.target.value.replace(/\D/g, ""))}
                placeholder="9000"
              />
            </Field>
            {role === "agency" ? (
              <Field label="Truck" htmlFor="db-truck" optional hint="You can also assign it later.">
                <Select
                  id="db-truck"
                  value={f.vehicleId}
                  onChange={(e) => set("vehicleId", e.target.value)}
                >
                  <option value="">Assign later</option>
                  {AGENCY_VEHICLES.filter((v) => v.status === "free").map((v) => (
                    <option key={v.id} value={v.id}>
                      {formatVehicleNumber(v.number)} · {findVehicle(v.typeCode)?.short} ·{" "}
                      {driverForVehicle(v.id)?.name ?? "No driver"}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : (
              <Field label="Truck" htmlFor="db-truck">
                <Input id="db-truck" value="GJ 03 CD 5678 · 20 ft closed (your truck)" readOnly />
              </Field>
            )}
            <Field label="Agreed price (₹)" htmlFor="db-amount">
              <Input
                id="db-amount"
                inputMode="numeric"
                value={f.amount}
                onChange={(e) => set("amount", e.target.value.replace(/\D/g, ""))}
                placeholder="24000"
              />
            </Field>
            <Field label="Advance received (₹)" htmlFor="db-advance" optional>
              <Input
                id="db-advance"
                inputMode="numeric"
                value={f.advance}
                onChange={(e) => set("advance", e.target.value.replace(/\D/g, ""))}
                placeholder="0"
              />
            </Field>
          </div>
          <Field label="Notes" htmlFor="db-notes" optional>
            <Textarea
              id="db-notes"
              value={f.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder="Pickup address, loading time, contact at drop"
            />
          </Field>
          {error ? <Notice tone="danger" icon={<CircleAlert />} title={error} /> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" size="lg">
              Add booking
            </Button>
            <ButtonLink href="/bookings" variant="outline" size="lg">
              Cancel
            </ButtonLink>
          </div>
        </form>
      </Card>
    </>
  );
}
