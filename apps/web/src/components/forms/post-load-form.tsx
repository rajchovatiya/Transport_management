"use client";

import { formatDate, formatINR, formatWeight, istDateString } from "@tx/utils";
import { ArrowLeft, ArrowRight, CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { RouteLine } from "@/components/listing/bits";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChoiceCard, Field, Input, Select, Textarea } from "@/components/ui/field";
import { Notice, Steps } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { GOODS_CATEGORIES, VEHICLE_TYPES, findCity, findVehicle } from "@/lib/data";

const STEPS = ["Route", "Goods", "Truck", "Price"];
const BODIES = ["Any", "Open", "Closed", "Container"] as const;

type Form = {
  from: string;
  to: string;
  date: string;
  goods: string;
  weightKg: string;
  description: string;
  vehicleType: string;
  body: (typeof BODIES)[number];
  budget: string;
  payment: "advance-balance" | "to-pay" | "discuss";
};

const PAYMENT_LABEL: Record<Form["payment"], string> = {
  "advance-balance": "Part advance, balance at delivery",
  "to-pay": "Full payment at delivery",
  discuss: "Discuss with transporter",
};

export function PostLoadForm({
  initialFrom = "",
  initialTo = "",
}: {
  initialFrom?: string;
  initialTo?: string;
}) {
  const today = istDateString(0);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Form>({
    from: initialFrom,
    to: initialTo,
    date: istDateString(2),
    goods: GOODS_CATEGORIES[0] ?? "",
    weightKg: "",
    description: "",
    vehicleType: "",
    body: "Any",
    budget: "",
    payment: "advance-balance",
  });
  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [key]: value }));
  const cityName = (raw: string) => findCity(raw)?.name ?? raw.trim();
  const weight = Number(form.weightKg);
  const suggested = VEHICLE_TYPES.find((v) => v.capacityKg >= weight);

  function validate(current: number): string | null {
    if (current === 0) {
      if (!form.from.trim() || !form.to.trim()) return "Please enter the pickup and drop cities.";
      if (cityName(form.from).toLowerCase() === cityName(form.to).toLowerCase())
        return "Pickup and drop cannot be the same city.";
      if (!form.date) return "Please choose the pickup date.";
    }
    if (current === 1 && !(weight > 0)) return "Please enter the weight in kg.";
    if (current === 3 && form.budget && !(Number(form.budget) > 0))
      return "Please enter the budget in rupees, or leave it empty.";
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

  const vehicleLabel = findVehicle(form.vehicleType)?.short ?? "Any truck";
  const summary = (
    <div className="rounded-2xl bg-canvas p-4">
      <RouteLine stops={[cityName(form.from) || "Pickup", cityName(form.to) || "Drop"]} />
      <p className="mt-2 text-sm text-ink-soft">
        {form.goods}
        {weight > 0 ? ` · ${formatWeight(weight)}` : ""} · {formatDate(form.date)} · {vehicleLabel}
        {form.body !== "Any" ? `, ${form.body.toLowerCase()}` : ""}
        {form.budget ? ` · Budget ${formatINR(Number(form.budget))}` : ""}
      </p>
    </div>
  );

  if (done) {
    return (
      <Card className="p-6 text-center sm:p-10">
        <CircleCheck className="mx-auto size-16 text-success" aria-hidden />
        <h2 className="mt-4 text-2xl font-bold text-ink">Your load is posted</h2>
        <p className="mx-auto mt-2 max-w-md text-ink-muted">
          Transporters on this route will send you prices. You will get a WhatsApp message for every
          new quote. Most loads get their first quote within 2 hours.
        </p>
        <div className="mx-auto mt-6 max-w-md text-left">{summary}</div>
        <div className="mx-auto mt-6 grid max-w-md gap-2 sm:grid-cols-2">
          <ButtonLink href="/loads/LD-1042">See sample quotes</ButtonLink>
          <ButtonLink
            variant="outline"
            href={`/search?from=${encodeURIComponent(cityName(form.from))}&to=${encodeURIComponent(cityName(form.to))}&date=${form.date}&weight=${weight}`}
          >
            Also search trucks
          </ButtonLink>
        </div>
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
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Pickup city" htmlFor="from">
                <PlaceInput
                  id="from"
                  placeholder="e.g. Morbi"
                  value={form.from}
                  onChange={(e) => set("from", e.target.value)}
                />
              </Field>
              <Field label="Drop city" htmlFor="to">
                <PlaceInput
                  id="to"
                  placeholder="e.g. Jaipur"
                  value={form.to}
                  onChange={(e) => set("to", e.target.value)}
                />
              </Field>
            </div>
            <Field label="Pickup date" htmlFor="date" className="sm:max-w-xs">
              <Input
                id="date"
                type="date"
                min={today}
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </Field>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="What are you sending?" htmlFor="goods">
                <Select
                  id="goods"
                  value={form.goods}
                  onChange={(e) => set("goods", e.target.value)}
                >
                  {GOODS_CATEGORIES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Total weight (kg)"
                htmlFor="weight"
                hint={weight > 0 ? `= ${formatWeight(weight)}` : "Example: 12000 for 12 tonnes"}
              >
                <Input
                  id="weight"
                  inputMode="numeric"
                  placeholder="e.g. 12000"
                  value={form.weightKg}
                  onChange={(e) => set("weightKg", e.target.value.replace(/\D/g, ""))}
                />
              </Field>
            </div>
            <Field label="Short description" htmlFor="description" optional>
              <Textarea
                id="description"
                placeholder="e.g. Floor tiles in boxes, on pallets. Loading by forklift."
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </Field>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-5">
            <Field
              label="Truck type"
              htmlFor="vehicle-type"
              hint={
                suggested && !form.vehicleType
                  ? `Tip: for ${formatWeight(weight)}, a ${suggested.short} or bigger works.`
                  : undefined
              }
            >
              <Select
                id="vehicle-type"
                value={form.vehicleType}
                onChange={(e) => set("vehicleType", e.target.value)}
              >
                <option value="">Any truck that fits</option>
                {VEHICLE_TYPES.map((v) => (
                  <option key={v.code} value={v.code} disabled={v.capacityKg < weight}>
                    {v.name}
                    {v.capacityKg < weight ? " (too small)" : ""}
                  </option>
                ))}
              </Select>
            </Field>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink">Body</legend>
              <div role="radiogroup" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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

        {step === 3 ? (
          <div className="grid gap-5">
            <Field
              label="Your budget for the full truck"
              htmlFor="budget"
              optional
              hint="Leave empty to let transporters quote. A budget helps you get faster replies."
            >
              <Input
                id="budget"
                inputMode="numeric"
                placeholder="e.g. 30000"
                icon={<span className="text-base font-semibold">₹</span>}
                value={form.budget}
                onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold text-ink">How will you pay?</legend>
              <div role="radiogroup" className="grid gap-3">
                {(Object.keys(PAYMENT_LABEL) as Form["payment"][]).map((p) => (
                  <ChoiceCard
                    key={p}
                    checked={form.payment === p}
                    onSelect={() => set("payment", p)}
                    title={PAYMENT_LABEL[p]}
                  />
                ))}
              </div>
            </fieldset>
            <div>
              <p className="mb-1.5 text-sm font-semibold text-ink">Check your load</p>
              {summary}
            </div>
            <Notice tone="info" title="Payments are between you and the transporter">
              Transport Exchange does not take any money in this version. Never pay an advance
              before the truck reaches your pickup point.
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
            {step === STEPS.length - 1 ? "Post my load" : "Next"}{" "}
            {step < STEPS.length - 1 ? <ArrowRight /> : null}
          </Button>
        </div>
      </form>
    </Card>
  );
}
