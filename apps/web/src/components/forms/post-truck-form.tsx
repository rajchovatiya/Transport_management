"use client";

import {
  addDays,
  formatDateRange,
  formatINR,
  formatVehicleNumber,
  istDateString,
  isValidVehicleNumber,
} from "@tx/utils";
import { ArrowLeft, ArrowRight, CircleCheck, Globe, MapPin, Plus, Share2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { RouteLine } from "@/components/listing/bits";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChoiceCard, Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice, Steps } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { VEHICLE_TYPES, findCity, findVehicle } from "@/lib/data";
import { AGENCY_VEHICLES, findFleetVehicle, type FleetVehicle } from "@/lib/carrier-data";
import type { BodyType } from "@/lib/types";
import { useRole } from "@/components/app/role-context";

const STEPS = ["Truck", "Route & dates", "Price"];
const BODIES: BodyType[] = ["Open", "Closed", "Container"];
const EXTRA_KM = [0, 50, 100, 200, 300];

type Form = {
  vehicleNo: string;
  vehicleType: string;
  body: BodyType;
  from: string;
  anyDestination: boolean;
  to: string;
  via: string[];
  availableFrom: string;
  availableTo: string;
  maxExtraKm: number;
  price: string;
  negotiable: boolean;
  note: string;
};

function PostTruckFormInner({
  initialVehicle,
  fleet,
}: {
  initialVehicle?: FleetVehicle;
  fleet?: FleetVehicle[];
}) {
  const today = istDateString(0);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Form>({
    vehicleNo: initialVehicle?.number ?? "",
    vehicleType: initialVehicle?.typeCode ?? "ICV_20FT",
    body: initialVehicle?.body ?? "Closed",
    from: findCity(initialVehicle?.location)?.name ?? "",
    anyDestination: false,
    to: "",
    via: [],
    availableFrom: istDateString(1),
    availableTo: istDateString(3),
    maxExtraKm: 100,
    price: "",
    negotiable: true,
    note: "",
  });
  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const cityName = (raw: string) => findCity(raw)?.name ?? raw.trim();
  const destination = form.anyDestination ? "Any city" : cityName(form.to);
  const stops = [cityName(form.from), ...form.via.filter(Boolean).map(cityName), destination];

  function validate(current: number): string | null {
    if (current === 0 && !isValidVehicleNumber(form.vehicleNo))
      return "Please enter a valid truck number, e.g. GJ 03 AB 1234.";
    if (current === 1) {
      if (!form.from.trim()) return "Where will the truck be free? Please enter the city.";
      if (!form.anyDestination && !form.to.trim())
        return "Please enter where the truck is going, or choose “Any city”.";
      if (
        !form.anyDestination &&
        cityName(form.from).toLowerCase() === cityName(form.to).toLowerCase()
      )
        return "Start and end city cannot be the same.";
      if (form.availableTo < form.availableFrom)
        return "The last date cannot be before the first date.";
    }
    if (current === 2 && form.price && !(Number(form.price) > 0))
      return "Please enter the price in rupees, or leave it empty.";
    return null;
  }

  function next(e: FormEvent) {
    e.preventDefault();
    const problem = validate(step);
    if (problem) return setError(problem);
    setError(null);
    if (step < STEPS.length - 1) setStep(step + 1);
    else setDone(true);
  }

  if (done) {
    const vehicle = findVehicle(form.vehicleType);
    const share = `Empty truck available: ${stops.join(" → ")}, ${formatDateRange(form.availableFrom, form.availableTo)}. ${vehicle?.short ?? ""} ${form.body.toLowerCase()} body, ${formatVehicleNumber(form.vehicleNo)}. Contact me on Transport Exchange.`;
    const searchTo = form.anyDestination ? "Delhi" : cityName(form.to);
    return (
      <Card className="p-6 text-center sm:p-10">
        <CircleCheck className="mx-auto size-16 text-success" aria-hidden />
        <h2 className="mt-4 text-2xl font-bold text-ink">Your truck is posted</h2>
        <p className="mx-auto mt-2 max-w-md text-ink-muted">
          Customers searching for {stops[0]} → {destination}
          {form.maxExtraKm > 0 ? `, and places up to ${form.maxExtraKm} km extra,` : ""} can now see
          your truck and contact you.
        </p>
        <div className="mx-auto mt-6 max-w-md rounded-2xl bg-canvas p-4 text-left">
          <RouteLine stops={stops} />
          <p className="mt-2 text-sm text-ink-muted">
            {formatVehicleNumber(form.vehicleNo)} · {vehicle?.short} · {form.body} ·{" "}
            {formatDateRange(form.availableFrom, form.availableTo)}
            {form.price ? ` · ${formatINR(Number(form.price))}` : ""}
          </p>
        </div>
        <div className="mx-auto mt-6 grid max-w-md gap-2 sm:grid-cols-2">
          <ButtonLink
            variant="whatsapp"
            href={`https://wa.me/?text=${encodeURIComponent(share)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Share2 /> Share on WhatsApp
          </ButtonLink>
          <ButtonLink
            variant="outline"
            href={`/search?from=${encodeURIComponent(stops[0] ?? "")}&to=${encodeURIComponent(searchTo)}`}
          >
            See it in search
          </ButtonLink>
        </div>
        <button
          type="button"
          className="mt-5 text-sm font-semibold text-brand-700 hover:underline"
          onClick={() => {
            setDone(false);
            setStep(0);
          }}
        >
          Post another truck
        </button>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-8">
      <CityDatalist />
      <Steps steps={STEPS} current={step} />
      <form onSubmit={next} noValidate className="mt-8">
        {step === 0 ? (
          <div className="grid gap-5">
            {fleet?.length ? (
              <Field
                label="Choose one of your trucks"
                htmlFor="fleet-truck"
                hint="Fills in the details below. Or type a new truck number."
              >
                <Select
                  id="fleet-truck"
                  value={fleet.find((v) => v.number === form.vehicleNo)?.id ?? ""}
                  onChange={(e) => {
                    const v = fleet.find((x) => x.id === e.target.value);
                    if (!v) return;
                    setForm((f) => ({
                      ...f,
                      vehicleNo: v.number,
                      vehicleType: v.typeCode,
                      body: v.body,
                      from: f.from || (findCity(v.location)?.name ?? ""),
                    }));
                  }}
                >
                  <option value="">Select a truck</option>
                  {fleet.map((v) => (
                    <option key={v.id} value={v.id}>
                      {formatVehicleNumber(v.number)} · {findVehicle(v.typeCode)?.short} · {v.body}
                      {v.status === "free"
                        ? " · Free"
                        : v.status === "trip"
                          ? " · On a trip"
                          : " · In repair"}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Truck number"
                htmlFor="vehicle-no"
                hint={
                  isValidVehicleNumber(form.vehicleNo)
                    ? `✓ ${formatVehicleNumber(form.vehicleNo)}`
                    : "Example: GJ 03 AB 1234"
                }
              >
                <Input
                  id="vehicle-no"
                  value={form.vehicleNo}
                  onChange={(e) => set("vehicleNo", e.target.value.toUpperCase())}
                  className="uppercase"
                  autoCapitalize="characters"
                />
              </Field>
              <Field label="Truck type" htmlFor="vehicle-type">
                <Select
                  id="vehicle-type"
                  value={form.vehicleType}
                  onChange={(e) => set("vehicleType", e.target.value)}
                >
                  {VEHICLE_TYPES.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink">Body</legend>
              <div role="radiogroup" className="grid gap-3 sm:grid-cols-3">
                {BODIES.map((b) => (
                  <ChoiceCard
                    key={b}
                    checked={form.body === b}
                    onSelect={() => set("body", b)}
                    title={b}
                  />
                ))}
              </div>
            </fieldset>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-5">
            <Field label="Truck will be free in" htmlFor="from">
              <PlaceInput
                id="from"
                placeholder="e.g. Delhi"
                value={form.from}
                onChange={(e) => set("from", e.target.value)}
              />
            </Field>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink">Going to</legend>
              <div role="radiogroup" className="grid gap-3 sm:grid-cols-2">
                <ChoiceCard
                  checked={!form.anyDestination}
                  onSelect={() => set("anyDestination", false)}
                  icon={<MapPin />}
                  title="A city"
                  description="e.g. going back home"
                />
                <ChoiceCard
                  checked={form.anyDestination}
                  onSelect={() => set("anyDestination", true)}
                  icon={<Globe />}
                  title="Any city"
                  description="Ready to go anywhere"
                />
              </div>
            </fieldset>
            {!form.anyDestination ? (
              <>
                <Field label="Destination city" htmlFor="to">
                  <PlaceInput
                    id="to"
                    placeholder="e.g. Rajkot"
                    value={form.to}
                    onChange={(e) => set("to", e.target.value)}
                  />
                </Field>
                <div>
                  <p className="mb-1.5 text-sm font-semibold text-ink">
                    Cities on the way <span className="font-normal text-ink-muted">(optional)</span>
                  </p>
                  <div className="grid gap-2">
                    {form.via.map((v, i) => (
                      <div key={i} className="flex gap-2">
                        <div className="flex-1">
                          <PlaceInput
                            aria-label={`City on the way ${i + 1}`}
                            placeholder="e.g. Jaipur"
                            value={v}
                            onChange={(e) =>
                              set(
                                "via",
                                form.via.map((x, j) => (j === i ? e.target.value : x)),
                              )
                            }
                          />
                        </div>
                        <Button
                          variant="ghost"
                          className="h-12"
                          aria-label="Remove city"
                          onClick={() =>
                            set(
                              "via",
                              form.via.filter((_, j) => j !== i),
                            )
                          }
                        >
                          <X />
                        </Button>
                      </div>
                    ))}
                  </div>
                  {form.via.length < 4 ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-2"
                      onClick={() => set("via", [...form.via, ""])}
                    >
                      <Plus /> Add a city on the way
                    </Button>
                  ) : null}
                  <p className="mt-1.5 text-sm text-ink-muted">
                    Customers in these cities will also find your truck.
                  </p>
                </div>
                <Field
                  label="Can go extra distance for a load?"
                  htmlFor="extra-km"
                  hint="Example: going to Delhi, but can go 250 km more to Dehradun."
                >
                  <Select
                    id="extra-km"
                    value={form.maxExtraKm}
                    onChange={(e) => set("maxExtraKm", Number(e.target.value))}
                  >
                    {EXTRA_KM.map((km) => (
                      <option key={km} value={km}>
                        {km === 0 ? "No, only this route" : `Yes, up to ${km} km extra`}
                      </option>
                    ))}
                  </Select>
                </Field>
              </>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Free from" htmlFor="available-from">
                <Input
                  id="available-from"
                  type="date"
                  min={today}
                  value={form.availableFrom}
                  onChange={(e) => {
                    const value = e.target.value;
                    setForm((f) => ({
                      ...f,
                      availableFrom: value,
                      availableTo: f.availableTo < value ? addDays(value, 2) : f.availableTo,
                    }));
                  }}
                />
              </Field>
              <Field label="Free till" htmlFor="available-to">
                <Input
                  id="available-to"
                  type="date"
                  min={form.availableFrom}
                  value={form.availableTo}
                  onChange={(e) => set("availableTo", e.target.value)}
                />
              </Field>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-5">
            <Field
              label="Expected price for the full truck"
              htmlFor="price"
              optional
              hint="Leave empty to get offers. Customers see it as “expected”, not final."
            >
              <Input
                id="price"
                inputMode="numeric"
                placeholder="e.g. 25000"
                icon={<span className="text-base font-semibold">₹</span>}
                value={form.price}
                onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <label className="flex items-center gap-3 text-ink-soft">
              <input
                type="checkbox"
                className="size-5 accent-brand-600"
                checked={form.negotiable}
                onChange={(e) => set("negotiable", e.target.checked)}
              />
              Price is negotiable
            </label>
            <Field label="Note for customers" htmlFor="note" optional>
              <Textarea
                id="note"
                placeholder="e.g. Tarpaulin available. Driver speaks Hindi and Gujarati."
                value={form.note}
                onChange={(e) => set("note", e.target.value)}
              />
            </Field>
            <div className="rounded-2xl bg-canvas p-4">
              <p className="text-sm font-semibold text-ink-muted">Your post</p>
              <div className="mt-2">
                <RouteLine stops={stops} />
              </div>
              <p className="mt-2 text-sm text-ink-soft">
                {formatVehicleNumber(form.vehicleNo)} · {findVehicle(form.vehicleType)?.short} ·{" "}
                {form.body} · {formatDateRange(form.availableFrom, form.availableTo)}
              </p>
            </div>
            <Notice tone="info" title="Your phone number stays private">
              Only logged-in customers can see it. You can hide the post any time once you get a
              load.
            </Notice>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="mt-5 text-sm font-medium text-danger">
            {error}
          </p>
        ) : null}

        <div className={cn("mt-8 flex gap-3", step === 0 ? "justify-end" : "justify-between")}>
          {step > 0 ? (
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                setError(null);
                setStep(step - 1);
              }}
            >
              <ArrowLeft /> Back
            </Button>
          ) : null}
          <Button type="submit" size="lg">
            {step === STEPS.length - 1 ? "Post my truck" : "Next"}{" "}
            {step < STEPS.length - 1 ? <ArrowRight /> : null}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** Post an empty truck. Agencies pick from their fleet; drivers get their own truck filled in. */
export function PostTruckForm({ vehicleId }: { vehicleId?: string }) {
  const { role } = useRole();
  const chosen =
    findFleetVehicle(vehicleId) ?? (role === "driver" ? findFleetVehicle("v-ravi") : undefined);
  return (
    <PostTruckFormInner
      key={`${role}-${chosen?.id ?? "none"}`}
      initialVehicle={chosen}
      fleet={role === "agency" ? AGENCY_VEHICLES : undefined}
    />
  );
}
