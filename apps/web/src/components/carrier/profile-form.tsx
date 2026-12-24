"use client";

import { gstinStateCode, isValidGSTIN } from "@tx/utils";
import { CircleCheck, ExternalLink, ImagePlus, MapPin } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRole } from "@/components/app/role-context";
import { CityDatalist, PlaceInput } from "@/components/search/place-input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Avatar, Notice, PageHeader, Rating } from "@/components/ui/misc";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { CITIES, VEHICLE_TYPES, carrierBySlug } from "@/lib/data";

const STATES = [...new Set(CITIES.map((c) => c.state))].sort();
const LANGUAGES = [
  "Hindi",
  "English",
  "Gujarati",
  "Marathi",
  "Punjabi",
  "Tamil",
  "Telugu",
  "Bengali",
];
const ABOUT_MAX = 400;

function Chips({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value])}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              on
                ? "border-brand-600 bg-brand-50 text-brand-700"
                : "border-line bg-white text-ink-soft hover:border-brand-300",
            )}
          >
            {on ? "✓ " : ""}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function ProfileForm() {
  const { role } = useRole();
  return role === "driver" ? <DriverProfile key="driver" /> : <AgencyProfile key="agency" />;
}

function LogoPicker({ name }: { name: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);
  return (
    <div className="flex items-center gap-4">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
        <img src={url} alt="Logo preview" className="size-16 rounded-full object-cover" />
      ) : (
        <Avatar name={name || "?"} size="lg" />
      )}
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:border-brand-300">
        <ImagePlus className="size-4" aria-hidden /> {url ? "Change photo" : "Add logo or photo"}
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && file.size <= 2_000_000) setUrl(URL.createObjectURL(file));
          }}
        />
      </label>
    </div>
  );
}

function SavedNotice({ slug }: { slug: string }) {
  return (
    <Notice tone="success" icon={<CircleCheck />} title="Profile saved">
      Customers see the changes on your public profile.{" "}
      <Link href={`/t/${slug}`} className="font-semibold underline">
        Open it
      </Link>
    </Notice>
  );
}

function AgencyProfile() {
  const carrier = carrierBySlug("bharat-roadlines");
  const [p, setP] = useState({
    name: carrier.name,
    about: carrier.about,
    address: "Shed 14, Transport Nagar, Gondal Road",
    city: carrier.city,
    since: String(carrier.since),
    gstin: "",
    officePhone: "",
    whatsapp: true,
    trucks: ["LCV_14FT", "ICV_19FT", "ICV_20FT", "MCV_24FT", "CONT_32FT_MXL"],
    allIndia: false,
    states: ["Gujarat", "Maharashtra", "Rajasthan", "Delhi", "Uttarakhand"],
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => {
    setSaved(false);
    setP((x) => ({ ...x, [k]: v }));
  };
  const gstinOk = !p.gstin || isValidGSTIN(p.gstin);
  const gstState = p.gstin && gstinOk ? gstinStateCode(p.gstin) : null;

  function save(e: FormEvent) {
    e.preventDefault();
    if (!p.name.trim()) return setError("Please enter your business name.");
    if (!p.city.trim()) return setError("Please enter your office city.");
    if (!/^\d{4}$/.test(p.since) || Number(p.since) > 2026 || Number(p.since) < 1900)
      return setError("Please enter the year you started, e.g. 2009.");
    if (!gstinOk)
      return setError("This GST number does not look right. Please check it, or leave it empty.");
    setError(null);
    setSaved(true);
  }

  return (
    <>
      <PageHeader
        title="Business profile"
        description="This is what customers see about your agency. A full profile gets more enquiries."
      />
      <CityDatalist />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <form onSubmit={save} noValidate className="space-y-5">
          <Card className="p-5 sm:p-6">
            <LogoPicker name={p.name} />
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Business name" htmlFor="biz-name">
                <Input id="biz-name" value={p.name} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label="In business since" htmlFor="since">
                <Input
                  id="since"
                  inputMode="numeric"
                  maxLength={4}
                  value={p.since}
                  onChange={(e) => set("since", e.target.value.replace(/\D/g, ""))}
                />
              </Field>
            </div>
            <Field
              label="About your business"
              htmlFor="about"
              className="mt-5"
              hint={`${p.about.length}/${ABOUT_MAX} · Say which routes and trucks you are best at.`}
            >
              <Textarea
                id="about"
                maxLength={ABOUT_MAX}
                value={p.about}
                onChange={(e) => set("about", e.target.value)}
              />
            </Field>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Office address" htmlFor="address" className="sm:col-span-2">
                <Input
                  id="address"
                  value={p.address}
                  onChange={(e) => set("address", e.target.value)}
                />
              </Field>
              <Field label="City" htmlFor="city">
                <PlaceInput
                  id="city"
                  value={p.city}
                  onChange={(e) => set("city", e.target.value)}
                />
              </Field>
              <Field
                label="GST number"
                htmlFor="gstin"
                optional
                error={
                  !gstinOk && p.gstin.length >= 15
                    ? "This GST number does not look right."
                    : undefined
                }
                hint={
                  gstState
                    ? `✓ Looks right · state code ${gstState}. Checking comes in Phase 1.5.`
                    : "15 characters, e.g. 24ABCDE1234F1Z5"
                }
              >
                <Input
                  id="gstin"
                  maxLength={15}
                  value={p.gstin}
                  onChange={(e) => set("gstin", e.target.value.toUpperCase().replace(/\s/g, ""))}
                  className="uppercase"
                />
              </Field>
              <Field
                label="Office phone"
                htmlFor="office-phone"
                optional
                hint="Shown only to logged-in customers."
              >
                <Input
                  id="office-phone"
                  type="tel"
                  value={p.officePhone}
                  onChange={(e) => set("officePhone", e.target.value)}
                  placeholder="0281 234 5678"
                />
              </Field>
              <div className="flex items-end pb-1">
                <Switch
                  checked={p.whatsapp}
                  onChange={(v) => set("whatsapp", v)}
                  label="Customers can WhatsApp us"
                />
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <p className="mb-2 text-sm font-semibold text-ink">Trucks you run</p>
            <Chips
              label="Trucks you run"
              value={p.trucks}
              onChange={(v) => set("trucks", v)}
              options={VEHICLE_TYPES.map((v) => ({ value: v.code, label: v.short }))}
            />
            <div className="mt-6">
              <Switch
                checked={p.allIndia}
                onChange={(v) => set("allIndia", v)}
                label="We go anywhere in India"
                description="Turn off to choose the states you serve."
              />
            </div>
            {!p.allIndia ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold text-ink">States you serve</p>
                <Chips
                  label="States you serve"
                  value={p.states}
                  onChange={(v) => set("states", v)}
                  options={STATES.map((s) => ({ value: s, label: s }))}
                />
              </div>
            ) : null}
          </Card>

          {error ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          ) : null}
          {saved ? <SavedNotice slug={carrier.slug} /> : null}
          <div className="flex justify-end">
            <Button type="submit" size="lg">
              Save profile
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardHeader title="How customers see you" />
            <div className="p-5">
              <div className="flex items-center gap-3">
                <Avatar name={p.name || "?"} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">
                    {p.name || "Your business name"}
                  </p>
                  <p className="flex items-center gap-1 text-sm text-ink-muted">
                    <MapPin className="size-3.5" aria-hidden /> {p.city || "City"} · since{" "}
                    {p.since || "—"}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge tone="brand">Transport agency</Badge>
                <Badge tone="success">Phone verified</Badge>
              </div>
              <Rating value={carrier.rating} count={carrier.reviews} className="mt-3" />
              <p className="mt-3 line-clamp-4 text-sm text-ink-soft">
                {p.about || "Tell customers about your business."}
              </p>
              <p className="mt-3 text-sm text-ink-muted">
                {p.trucks.length} truck types ·{" "}
                {p.allIndia ? "All India" : `${p.states.length} states`}
              </p>
            </div>
          </Card>
          <Link
            href={`/t/${carrier.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            Open my public profile <ExternalLink className="size-4" aria-hidden />
          </Link>
        </aside>
      </div>
    </>
  );
}

function DriverProfile() {
  const carrier = carrierBySlug("ravi-owner-driver");
  const [p, setP] = useState({
    name: "Ravi K.",
    home: carrier.city,
    years: "8",
    languages: ["Hindi", "Gujarati"],
    routes: "Gujarat to Delhi NCR, Rajasthan, Mumbai",
    about: carrier.about,
  });
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => {
    setSaved(false);
    setP((x) => ({ ...x, [k]: v }));
  };

  function save(e: FormEvent) {
    e.preventDefault();
    if (!p.name.trim() || !p.home.trim()) return setError("Please enter your name and home city.");
    setError(null);
    setSaved(true);
  }

  return (
    <>
      <PageHeader
        title="My profile"
        description="Customers see this before they call you. Keep it short and true."
      />
      <CityDatalist />
      <form onSubmit={save} noValidate className="mx-auto max-w-3xl space-y-5">
        <Card className="p-5 sm:p-6">
          <LogoPicker name={p.name} />
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field
              label="Your name"
              htmlFor="d-name"
              hint="Customers see your first name and the first letter of your surname."
            >
              <Input id="d-name" value={p.name} onChange={(e) => set("name", e.target.value)} />
            </Field>
            <Field label="Home city" htmlFor="d-home">
              <PlaceInput
                id="d-home"
                value={p.home}
                onChange={(e) => set("home", e.target.value)}
              />
            </Field>
            <Field label="Years of driving" htmlFor="d-years">
              <Input
                id="d-years"
                inputMode="numeric"
                maxLength={2}
                value={p.years}
                onChange={(e) => set("years", e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field label="Routes you know best" htmlFor="d-routes" optional>
              <Input
                id="d-routes"
                value={p.routes}
                onChange={(e) => set("routes", e.target.value)}
              />
            </Field>
          </div>
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-ink">Languages you speak</p>
            <Chips
              label="Languages"
              value={p.languages}
              onChange={(v) => set("languages", v)}
              options={LANGUAGES.map((l) => ({ value: l, label: l }))}
            />
          </div>
          <Field
            label="About you"
            htmlFor="d-about"
            className="mt-5"
            hint={`${p.about.length}/${ABOUT_MAX}`}
          >
            <Textarea
              id="d-about"
              maxLength={ABOUT_MAX}
              value={p.about}
              onChange={(e) => set("about", e.target.value)}
            />
          </Field>
        </Card>
        <Notice tone="info" title="Driving licence check comes next">
          Adding your licence for a &quot;Licence checked&quot; badge arrives in Phase 1.5.
        </Notice>
        {error ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        ) : null}
        {saved ? <SavedNotice slug={carrier.slug} /> : null}
        <div className="flex justify-end">
          <Button type="submit" size="lg">
            Save profile
          </Button>
        </div>
      </form>
    </>
  );
}
