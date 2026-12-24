"use client";

import { parseCsv, toCsv } from "@tx/utils";
import {
  CircleCheck,
  Download,
  FileSpreadsheet,
  Plus,
  Trash2,
  TriangleAlert,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { CityDatalist, CITY_LIST_ID } from "@/components/search/place-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/misc";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { VEHICLE_TYPES, findCity, findVehicle } from "@/lib/data";
import type { RateCard, RateRow } from "@/lib/carrier-data";

type EditRow = {
  key: number;
  from: string;
  to: string;
  typeCode: string;
  rate: string;
  per: RateRow["per"];
};
type ImportResult = { rows: Omit<EditRow, "key">[]; problems: string[]; warnings: string[] };

const HEADER = ["From", "To", "Truck", "Price", "Per"];

/** Accepts "20 ft truck", "20ft", "ICV_20FT" or the full name. */
function matchTruck(text: string): string | undefined {
  const t = text.toLowerCase().replace(/[\s_-]+/g, "");
  if (!t) return undefined;
  const hit = VEHICLE_TYPES.find((v) =>
    [v.code, v.short, v.name].some((x) => x.toLowerCase().replace(/[\s_-]+/g, "") === t),
  );
  if (hit) return hit.code;
  const partial = VEHICLE_TYPES.filter((v) =>
    v.short
      .toLowerCase()
      .replace(/[\s_-]+/g, "")
      .startsWith(t),
  );
  return partial.length === 1 ? partial[0]?.code : undefined;
}

function readCsv(text: string): ImportResult {
  const table = parseCsv(text);
  const problems: string[] = [];
  const warnings: string[] = [];
  const rows: ImportResult["rows"] = [];
  const hasHeader = table[0]?.[0]?.trim().toLowerCase() === "from";
  table.slice(hasHeader ? 1 : 0).forEach((cells, i) => {
    const line = i + (hasHeader ? 2 : 1);
    const [from = "", to = "", truck = "", price = "", per = "trip"] = cells.map((c) => c.trim());
    const typeCode = matchTruck(truck);
    const amount = Number(price.replace(/[₹,\s]/g, ""));
    const unit =
      per.toLowerCase().startsWith("t") && per.toLowerCase() !== "trip" ? "tonne" : "trip";
    if (!from || !to) return problems.push(`Line ${line}: "From" and "To" are needed.`);
    if (!typeCode)
      return problems.push(`Line ${line}: truck "${truck}" not recognised. Example: 20 ft truck.`);
    if (!(amount > 0)) return problems.push(`Line ${line}: price "${price}" is not a number.`);
    for (const c of [from, to])
      if (!findCity(c)) warnings.push(`Line ${line}: "${c}" is not in the preview city list.`);
    rows.push({
      from: findCity(from)?.name ?? from,
      to: findCity(to)?.name ?? to,
      typeCode,
      rate: String(Math.round(amount)),
      per: unit,
    });
  });
  return { rows, problems, warnings };
}

function download(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function RateCardEditor({ initial }: { initial: RateCard | null }) {
  const nextKey = useRef(1);
  const toEdit = (r: Omit<RateRow, "id" | "rate"> & { rate: number | string }): EditRow => ({
    key: nextKey.current++,
    from: r.from,
    to: r.to,
    typeCode: r.typeCode,
    rate: String(r.rate),
    per: r.per,
  });
  const fileInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initial?.name ?? "");
  const [validTill, setValidTill] = useState(initial?.validTill ?? "2027-03-31");
  const [showInSearch, setShowInSearch] = useState(initial?.showInSearch ?? true);
  const [rows, setRows] = useState<EditRow[]>(() =>
    initial
      ? initial.rows.map(toEdit)
      : [toEdit({ from: "", to: "", typeCode: "ICV_20FT", rate: "", per: "trip" })],
  );
  const [imported, setImported] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const change = (key: number, patch: Partial<EditRow>) => {
    setSaved(false);
    setRows((list) => list.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  };

  function exportCsv() {
    const data = rows.map((r) => [
      r.from,
      r.to,
      findVehicle(r.typeCode)?.short ?? r.typeCode,
      Number(r.rate) || 0,
      r.per,
    ]);
    download(
      `${(name || "rate-card").replace(/[^\w-]+/g, "-").toLowerCase()}.csv`,
      toCsv([HEADER, ...data]),
    );
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 1_000_000)
      return setError("This file is too big. Please keep it under 1 MB (about 10,000 rows).");
    setImported(readCsv(await file.text()));
    if (fileInput.current) fileInput.current.value = "";
  }

  function applyImport(mode: "add" | "replace") {
    if (!imported) return;
    const added = imported.rows.map(toEdit);
    setRows((list) =>
      mode === "replace" ? added : [...list.filter((r) => r.from || r.to), ...added],
    );
    setImported(null);
    setSaved(false);
  }

  function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setError("Please give the rate card a name.");
    if (rows.length === 0) return setError("Please add at least one price.");
    const bad = rows.findIndex((r) => !r.from.trim() || !r.to.trim() || !(Number(r.rate) > 0));
    if (bad >= 0) return setError(`Row ${bad + 1}: please fill From, To and a price.`);
    setError(null);
    setSaved(true);
  }

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      <CityDatalist />
      <Card className="p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
          <Field label="Name" htmlFor="card-name">
            <Input
              id="card-name"
              placeholder="e.g. Standard rates 2027"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Valid till" htmlFor="valid-till">
            <Input
              id="valid-till"
              type="date"
              value={validTill}
              onChange={(e) => setValidTill(e.target.value)}
            />
          </Field>
        </div>
        <Switch
          className="mt-5"
          checked={showInSearch}
          onChange={setShowInSearch}
          label="Show these rates in search"
          description="Customers see them as “Agency's rate · not final”."
        />
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-semibold text-ink">Prices</h2>
            <p className="text-sm text-ink-muted">{rows.length} rows</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileInput}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
            <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
              <Upload /> Import CSV
            </Button>
            <Button variant="outline" size="sm" onClick={exportCsv}>
              <Download /> Download CSV
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                download(
                  "rate-card-template.csv",
                  toCsv([
                    HEADER,
                    ["Rajkot", "Delhi", "20 ft truck", 38000, "trip"],
                    ["Rajkot", "Kolkata", "12-wheeler", 3600, "tonne"],
                  ]),
                )
              }
            >
              <FileSpreadsheet /> Template
            </Button>
          </div>
        </div>

        <div className="hidden grid-cols-[1fr_1fr_1fr_8rem_7rem_2.5rem] gap-2 px-5 pt-4 text-xs font-semibold tracking-wide text-ink-muted uppercase md:grid">
          <span>From</span>
          <span>To</span>
          <span>Truck</span>
          <span>Price ₹</span>
          <span>Per</span>
          <span />
        </div>
        <ul className="divide-y divide-line md:divide-y-0">
          {rows.map((r, i) => (
            <li
              key={r.key}
              className="grid grid-cols-2 gap-2 px-5 py-4 md:grid-cols-[1fr_1fr_1fr_8rem_7rem_2.5rem] md:py-2"
            >
              <Input
                aria-label={`Row ${i + 1} from`}
                placeholder="From"
                list={CITY_LIST_ID}
                value={r.from}
                onChange={(e) => change(r.key, { from: e.target.value })}
                className="h-11"
              />
              <Input
                aria-label={`Row ${i + 1} to`}
                placeholder="To"
                list={CITY_LIST_ID}
                value={r.to}
                onChange={(e) => change(r.key, { to: e.target.value })}
                className="h-11"
              />
              <div className="col-span-2 md:col-span-1">
                <Select
                  aria-label={`Row ${i + 1} truck`}
                  value={r.typeCode}
                  onChange={(e) => change(r.key, { typeCode: e.target.value })}
                  className="h-11"
                >
                  {VEHICLE_TYPES.map((v) => (
                    <option key={v.code} value={v.code}>
                      {v.short}
                    </option>
                  ))}
                </Select>
              </div>
              <Input
                aria-label={`Row ${i + 1} price`}
                placeholder="Price"
                inputMode="numeric"
                value={r.rate}
                onChange={(e) => change(r.key, { rate: e.target.value.replace(/\D/g, "") })}
                className={cn("h-11 tabular", r.rate && !(Number(r.rate) > 0) && "border-danger")}
              />
              <Select
                aria-label={`Row ${i + 1} per`}
                value={r.per}
                onChange={(e) => change(r.key, { per: e.target.value as RateRow["per"] })}
                className="h-11"
              >
                <option value="trip">per trip</option>
                <option value="tonne">per tonne</option>
              </Select>
              <Button
                variant="ghost"
                className="col-span-2 h-11 justify-self-end md:col-span-1"
                aria-label={`Remove row ${i + 1}`}
                onClick={() => setRows((list) => list.filter((x) => x.key !== r.key))}
              >
                <Trash2 /> <span className="md:hidden">Remove</span>
              </Button>
            </li>
          ))}
        </ul>
        <div className="border-t border-line px-5 py-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setRows((list) => [
                ...list,
                toEdit({
                  from: list.at(-1)?.from ?? "",
                  to: "",
                  typeCode: "ICV_20FT",
                  rate: "",
                  per: "trip",
                }),
              ])
            }
          >
            <Plus /> Add a price
          </Button>
        </div>
      </Card>

      {error ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {saved ? (
        <Notice tone="success" icon={<CircleCheck />} title="Rate card saved">
          {showInSearch
            ? "Your rates now show on matching routes in search."
            : "Only your team can see these rates."}{" "}
          <Link href="/rates" className="font-semibold underline">
            Back to rate cards
          </Link>
        </Notice>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" size="lg">
          Save rate card
        </Button>
      </div>

      <Dialog open={imported !== null} onClose={() => setImported(null)} title="Check your file">
        {imported ? (
          <div className="space-y-4">
            <p className="text-ink-soft">
              <span className="font-semibold text-ink">{imported.rows.length} rows ready</span>
              {imported.problems.length
                ? ` · ${imported.problems.length} rows will be skipped`
                : ""}
            </p>
            {imported.problems.length ? (
              <Notice tone="danger" icon={<TriangleAlert />} title="Rows with problems">
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {imported.problems.slice(0, 6).map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                  {imported.problems.length > 6 ? (
                    <li>and {imported.problems.length - 6} more</li>
                  ) : null}
                </ul>
              </Notice>
            ) : null}
            {imported.warnings.length ? (
              <Notice tone="warning" title="Please check">
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {imported.warnings.slice(0, 4).map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </Notice>
            ) : null}
            <p className="text-xs text-ink-muted">
              Columns: From, To, Truck, Price, Per (trip or tonne). Download the template to see an
              example.
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                variant="outline"
                disabled={!imported.rows.length}
                onClick={() => applyImport("replace")}
              >
                Replace all rows
              </Button>
              <Button disabled={!imported.rows.length} onClick={() => applyImport("add")}>
                Add {imported.rows.length} rows
              </Button>
            </div>
          </div>
        ) : null}
      </Dialog>
    </form>
  );
}
