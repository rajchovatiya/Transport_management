"use client";

import { formatDate } from "@tx/utils";
import { Plus, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Field, Input, Select } from "@tx/ui/field";
import { Notice, PageHeader } from "@tx/ui/misc";
import { Switch } from "@tx/ui/switch";
import { DIESEL, GOODS, PLACES, VEHICLE_TYPES, type Place } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { DataTable, Require, Toast } from "./bits";

function ReadOnlyNote() {
  const { can } = useAdmin();
  return can("masterdata:write") ? null : (
    <Notice tone="info" className="mb-5" title="View only">
      Your role can see this list but not change it.
    </Notice>
  );
}

/** A-32: places, including transport nagars and industrial areas, with other names people type. */
export function PlacesAdmin() {
  return (
    <Require perm="masterdata:read">
      <PlacesBody />
    </Require>
  );
}

function PlacesBody() {
  const { can, log } = useAdmin();
  const [places, setPlaces] = useState(PLACES);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({
    name: "",
    state: "Gujarat",
    kind: "Transport nagar" as Place["kind"],
    pincode: "",
    aliases: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const words = q.trim().toLowerCase();
  const shown = places.filter(
    (p) =>
      !words ||
      `${p.name} ${p.state} ${p.pincode} ${p.aliases.join(" ")}`.toLowerCase().includes(words),
  );

  function add(e: FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 3) return setError("Enter the place name.");
    if (!/^\d{6}$/.test(form.pincode)) return setError("Pincode must be 6 digits.");
    if (places.some((p) => p.name.toLowerCase() === form.name.trim().toLowerCase()))
      return setError("This place already exists.");
    const place: Place = {
      id: `p${Date.now()}`,
      name: form.name.trim(),
      state: form.state,
      kind: form.kind,
      pincode: form.pincode,
      aliases: form.aliases
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
    };
    setPlaces((l) => [place, ...l]);
    log("Added place", place.name, `${place.kind}, ${place.state} ${place.pincode}`);
    setToast(`${place.name} added. It shows in city search after the next refresh.`);
    setForm((f) => ({ ...f, name: "", pincode: "", aliases: "" }));
    setError(null);
  }

  return (
    <>
      <PageHeader
        title="Places"
        description="Cities, transport nagars and industrial areas people can search. The full All-India list with pincodes is imported in M2."
      />
      <ReadOnlyNote />
      <Toast text={toast} onClose={() => setToast(null)} />
      {can("masterdata:write") ? (
        <Card className="mb-6">
          <CardHeader title="Add a place" />
          <form onSubmit={add} noValidate className="grid gap-4 px-5 py-5 md:grid-cols-3">
            <Field label="Name" htmlFor="pl-name">
              <Input
                id="pl-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Transport Nagar, Indore"
              />
            </Field>
            <Field label="Type" htmlFor="pl-kind">
              <Select
                id="pl-kind"
                value={form.kind}
                onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value as Place["kind"] }))}
              >
                <option>City</option>
                <option>Transport nagar</option>
                <option>Industrial area</option>
              </Select>
            </Field>
            <Field label="State" htmlFor="pl-state">
              <Select
                id="pl-state"
                value={form.state}
                onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
              >
                {[
                  "Gujarat",
                  "Maharashtra",
                  "Delhi",
                  "Rajasthan",
                  "Madhya Pradesh",
                  "Punjab",
                  "Uttar Pradesh",
                  "West Bengal",
                  "Karnataka",
                  "Tamil Nadu",
                  "Telangana",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <Field label="Pincode" htmlFor="pl-pin">
              <Input
                id="pl-pin"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, pincode: e.target.value.replace(/\D/g, "") }))
                }
              />
            </Field>
            <Field
              label="Other names"
              htmlFor="pl-alias"
              optional
              hint="Comma separated, e.g. local spellings"
            >
              <Input
                id="pl-alias"
                value={form.aliases}
                onChange={(e) => setForm((f) => ({ ...f, aliases: e.target.value }))}
              />
            </Field>
            <div className="flex items-end">
              <Button type="submit" full>
                <Plus /> Add place
              </Button>
            </div>
          </form>
          {error ? (
            <p role="alert" className="px-5 pb-4 text-sm font-medium text-danger">
              {error}
            </p>
          ) : null}
        </Card>
      ) : null}
      <div className="mb-3 max-w-sm">
        <label htmlFor="pl-search" className="sr-only">
          Search places
        </label>
        <Input
          id="pl-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, pincode or other name"
        />
      </div>
      <DataTable
        caption="Places"
        head={[
          { label: "Name" },
          { label: "Type" },
          { label: "State" },
          { label: "Pincode" },
          { label: "Other names" },
        ]}
      >
        {shown.map((p) => (
          <tr key={p.id}>
            <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
              {p.name}
            </th>
            <td className="px-4 py-3">
              <Badge
                tone={
                  p.kind === "City" ? "brand" : p.kind === "Transport nagar" ? "accent" : "neutral"
                }
              >
                {p.kind}
              </Badge>
            </td>
            <td className="px-4 py-3 text-ink-soft">{p.state}</td>
            <td className="tabular px-4 py-3 text-ink-soft">{p.pincode}</td>
            <td className="px-4 py-3 text-ink-soft">{p.aliases.join(", ") || "-"}</td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}

/** A-33: truck types with capacity; switching one off hides it from new posts. */
export function VehicleTypesAdmin() {
  return (
    <Require perm="masterdata:read">
      <VehicleBody />
    </Require>
  );
}

function VehicleBody() {
  const { can, log } = useAdmin();
  const [rows, setRows] = useState(VEHICLE_TYPES);
  return (
    <>
      <PageHeader
        title="Truck types"
        description="Truck sizes users choose from. Prices per km are on the Prices page."
      />
      <ReadOnlyNote />
      <DataTable
        caption="Truck types"
        head={[
          { label: "Truck" },
          { label: "Code" },
          { label: "Carries up to", align: "right" },
          { label: "Shown to users" },
        ]}
      >
        {rows.map((v) => (
          <tr key={v.code}>
            <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
              {v.name}
            </th>
            <td className="px-4 py-3 font-mono text-xs text-ink-muted">{v.code}</td>
            <td className="tabular px-4 py-3 text-right text-ink-soft">{v.capacityT} t</td>
            <td className="px-4 py-3">
              {can("masterdata:write") ? (
                <Switch
                  checked={v.active}
                  aria-label={`Show ${v.name} to users`}
                  onChange={(on) => {
                    setRows((l) => l.map((x) => (x.code === v.code ? { ...x, active: on } : x)));
                    log(on ? "Turned on truck type" : "Turned off truck type", v.name);
                  }}
                />
              ) : (
                <Badge tone={v.active ? "success" : "neutral"}>
                  {v.active ? "Shown" : "Hidden"}
                </Badge>
              )}
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}

/** A-34: goods categories. */
export function GoodsAdmin() {
  return (
    <Require perm="masterdata:read">
      <GoodsBody />
    </Require>
  );
}

function GoodsBody() {
  const { can, log } = useAdmin();
  const [rows, setRows] = useState(GOODS);
  const [name, setName] = useState("");
  return (
    <>
      <PageHeader
        title="Goods categories"
        description="What users can pick when they post a load."
      />
      <ReadOnlyNote />
      {can("masterdata:write") ? (
        <form
          className="mb-5 flex max-w-xl gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = name.trim();
            if (v.length < 3 || rows.some((r) => r.name.toLowerCase() === v.toLowerCase())) return;
            setRows((l) => [...l, { name: v, active: true }]);
            log("Added goods category", v);
            setName("");
          }}
        >
          <label htmlFor="goods-new" className="sr-only">
            New category
          </label>
          <Input
            id="goods-new"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New category, e.g. Paper & printing"
          />
          <Button type="submit" disabled={name.trim().length < 3}>
            <Plus /> Add
          </Button>
        </form>
      ) : null}
      <DataTable
        caption="Goods categories"
        head={[{ label: "Category" }, { label: "Note" }, { label: "Shown to users" }]}
      >
        {rows.map((g) => (
          <tr key={g.name}>
            <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
              {g.name}
            </th>
            <td className="px-4 py-3 text-ink-soft">{g.note ?? "-"}</td>
            <td className="px-4 py-3">
              {can("masterdata:write") ? (
                <Switch
                  checked={g.active}
                  aria-label={`Show ${g.name}`}
                  onChange={(on) => {
                    setRows((l) => l.map((x) => (x.name === g.name ? { ...x, active: on } : x)));
                    log(on ? "Turned on goods category" : "Turned off goods category", g.name);
                  }}
                />
              ) : (
                <Badge tone={g.active ? "success" : "neutral"}>
                  {g.active ? "Shown" : "Hidden"}
                </Badge>
              )}
            </td>
          </tr>
        ))}
      </DataTable>
    </>
  );
}

/** A-35: the numbers behind price estimates. Changes apply to new estimates only. */
export function PricingAdmin() {
  return (
    <Require perm="masterdata:read">
      <PricingBody />
    </Require>
  );
}

function PricingBody() {
  const { can, log } = useAdmin();
  const edit = can("masterdata:write");
  const [rates, setRates] = useState(() =>
    Object.fromEntries(VEHICLE_TYPES.map((v) => [v.code, String(v.perKm)])),
  );
  const [minCharge, setMinCharge] = useState("5000");
  const [roadFactor, setRoadFactor] = useState("1.25");
  const [backhaul, setBackhaul] = useState("0.8");
  const [diesel, setDiesel] = useState(() =>
    Object.fromEntries(DIESEL.map((d) => [d.state, String(d.price)])),
  );
  const [toast, setToast] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function save(e: FormEvent) {
    e.preventDefault();
    const bad = Object.entries(rates).find(([, v]) => !(Number(v) > 0));
    if (bad) return setError("Every per-km rate must be a number above 0.");
    if (!(Number(minCharge) >= 0)) return setError("Minimum charge must be a number.");
    const rf = Number(roadFactor);
    if (!(rf >= 1 && rf <= 2)) return setError("Road factor must be between 1 and 2.");
    const bf = Number(backhaul);
    if (!(bf >= 0.5 && bf <= 1)) return setError("Backhaul factor must be between 0.5 and 1.");
    const changed = VEHICLE_TYPES.filter((v) => String(v.perKm) !== rates[v.code]).map(
      (v) => `${v.name} ₹${v.perKm} → ₹${rates[v.code]}`,
    );
    log(
      "Updated prices",
      "Price estimate settings",
      changed.length
        ? changed.join("; ")
        : `Min charge ₹${minCharge}, road factor ${roadFactor}, backhaul factor ${backhaul}`,
    );
    setToast(
      "Saved. New estimates use these numbers. Posted prices by transporters do not change.",
    );
    setError(null);
  }

  return (
    <>
      <PageHeader
        title="Prices & diesel"
        description="Numbers behind the price estimates users see. Transporters always set their own final price."
      />
      <ReadOnlyNote />
      <Toast text={toast} onClose={() => setToast(null)} />
      <form onSubmit={save} noValidate>
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Card>
            <CardHeader
              title="Per-km rate by truck"
              description="Estimate = road km × rate, but never below the minimum charge."
            />
            <div className="divide-y divide-line">
              {VEHICLE_TYPES.map((v) => (
                <div key={v.code} className="flex items-center justify-between gap-4 px-5 py-2.5">
                  <label htmlFor={`rate-${v.code}`} className="text-ink">
                    {v.name} <span className="text-sm text-ink-muted">({v.capacityT} t)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-ink-muted">₹</span>
                    <Input
                      id={`rate-${v.code}`}
                      inputMode="decimal"
                      value={rates[v.code] ?? ""}
                      onChange={(e) =>
                        setRates((r) => ({ ...r, [v.code]: e.target.value.replace(/[^\d.]/g, "") }))
                      }
                      disabled={!edit}
                      className="h-10 w-24 text-right"
                    />
                    <span className="text-sm text-ink-muted">/ km</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <div className="space-y-6">
            <Card>
              <CardHeader title="General" />
              <div className="grid gap-4 px-5 py-5">
                <Field label="Minimum charge (₹)" htmlFor="min-charge" hint="For short trips.">
                  <Input
                    id="min-charge"
                    inputMode="numeric"
                    value={minCharge}
                    onChange={(e) => setMinCharge(e.target.value.replace(/\D/g, ""))}
                    disabled={!edit}
                  />
                </Field>
                <Field
                  label="Road factor"
                  htmlFor="road-factor"
                  hint="Straight-line distance × this ≈ road distance. Used until real road routes arrive in M3."
                >
                  <Input
                    id="road-factor"
                    inputMode="decimal"
                    value={roadFactor}
                    onChange={(e) => setRoadFactor(e.target.value.replace(/[^\d.]/g, ""))}
                    disabled={!edit}
                  />
                </Field>
                <Field
                  label="Backhaul factor"
                  htmlFor="backhaul"
                  hint="Extra km for a truck going out of its way are priced at rate × this. Used when matching arrives in M4."
                >
                  <Input
                    id="backhaul"
                    inputMode="decimal"
                    value={backhaul}
                    onChange={(e) => setBackhaul(e.target.value.replace(/[^\d.]/g, ""))}
                    disabled={!edit}
                  />
                </Field>
              </div>
            </Card>
            <Card>
              <CardHeader
                title="Diesel price by state (₹ / litre)"
                description="Sample values. Used to explain price changes."
              />
              <div className="divide-y divide-line">
                {DIESEL.map((d) => (
                  <div
                    key={d.state}
                    className="flex items-center justify-between gap-4 px-5 py-2.5"
                  >
                    <label htmlFor={`diesel-${d.state}`} className="text-ink">
                      {d.state}{" "}
                      <span className="text-xs text-ink-muted">
                        · {formatDate(d.updated, { withYear: false })}
                      </span>
                    </label>
                    <Input
                      id={`diesel-${d.state}`}
                      inputMode="decimal"
                      value={diesel[d.state] ?? ""}
                      onChange={(e) =>
                        setDiesel((x) => ({
                          ...x,
                          [d.state]: e.target.value.replace(/[^\d.]/g, ""),
                        }))
                      }
                      disabled={!edit}
                      className="h-10 w-24 text-right"
                    />
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
        {error ? <Notice tone="danger" className="mt-5" title={error} /> : null}
        {edit ? (
          <Button type="submit" size="lg" className="mt-6">
            <Save /> Save prices
          </Button>
        ) : null}
      </form>
    </>
  );
}
