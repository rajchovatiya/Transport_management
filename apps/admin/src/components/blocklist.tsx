"use client";

import { formatDate } from "@tx/utils";
import { Plus, ShieldBan, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Field, Input, Select } from "@tx/ui/field";
import { PageHeader } from "@tx/ui/misc";
import { BLOCKLIST, type BlockEntry, type BlockType } from "@/lib/data";
import { ROLES } from "@/lib/roles";
import { useAdmin } from "./admin-context";
import { DataTable, ReasonDialog, Require, Toast } from "./bits";

const TYPES: BlockType[] = [
  "Phone",
  "UPI ID",
  "GSTIN",
  "PAN",
  "Vehicle number",
  "Device",
  "IP address",
];

/** Show only the start and end so staff screens never hold the full value. */
function mask(value: string) {
  const v = value.trim();
  if (v.length <= 6) return `${v.slice(0, 1)}•••`;
  return `${v.slice(0, 4)}•••${v.slice(-3)}`;
}

/** A-22: values that can never sign up or post again. Stored hashed on the server (docs/11 §3.7). */
export function Blocklist() {
  return (
    <Require perm="trust:manage">
      <Body />
    </Require>
  );
}

function Body() {
  const { log, role } = useAdmin();
  const [list, setList] = useState(BLOCKLIST);
  const [type, setType] = useState<BlockType>("Phone");
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<BlockEntry | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function add(e: FormEvent) {
    e.preventDefault();
    if (value.trim().length < 4) return setError("Enter the value to block.");
    if (reason.trim().length < 5) return setError("Enter a reason (at least 5 characters).");
    const entry: BlockEntry = {
      id: `b${Date.now()}`,
      type,
      value: mask(value),
      reason: reason.trim(),
      by: `You (${ROLES[role].label})`,
      at: new Date().toISOString(),
    };
    setList((l) => [entry, ...l]);
    log("Added to blocklist", `${type} ${entry.value}`, `Reason: ${entry.reason}`);
    setToast(`${type} blocked.`);
    setValue("");
    setReason("");
    setError(null);
  }

  return (
    <>
      <PageHeader
        title="Blocklist"
        description="Phones, UPI IDs, GSTINs, trucks and devices that can never sign up or post again."
      />
      <Toast text={toast} onClose={() => setToast(null)} />
      <Card className="mb-6">
        <CardHeader
          title="Block a value"
          description="Saved in a scrambled (hashed) form. After saving, only the start and end are shown."
        />
        <form
          onSubmit={add}
          noValidate
          className="grid gap-4 px-5 py-5 md:grid-cols-[12rem_1fr_1.4fr_auto] md:items-end"
        >
          <Field label="Type" htmlFor="bl-type">
            <Select
              id="bl-type"
              value={type}
              onChange={(e) => setType(e.target.value as BlockType)}
            >
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Value" htmlFor="bl-value">
            <Input
              id="bl-value"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              autoComplete="off"
            />
          </Field>
          <Field label="Reason" htmlFor="bl-reason">
            <Input
              id="bl-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Report R-2301, token money"
            />
          </Field>
          <Button type="submit" variant="danger">
            <Plus /> Block
          </Button>
        </form>
        {error ? (
          <p role="alert" className="px-5 pb-4 text-sm font-medium text-danger">
            {error}
          </p>
        ) : null}
      </Card>
      {list.length ? (
        <DataTable
          caption="Blocked values"
          head={[
            { label: "Type" },
            { label: "Value" },
            { label: "Reason" },
            { label: "Added by" },
            { label: "Date" },
            { label: "" },
          ]}
        >
          {list.map((b) => (
            <tr key={b.id}>
              <td className="px-4 py-3">
                <Badge tone="danger">{b.type}</Badge>
              </td>
              <td className="tabular px-4 py-3 font-medium text-ink">{b.value}</td>
              <td className="px-4 py-3 text-ink-soft">{b.reason}</td>
              <td className="px-4 py-3 text-ink-soft">{b.by}</td>
              <td className="px-4 py-3 text-ink-soft">{formatDate(b.at)}</td>
              <td className="px-4 py-3 text-right">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setRemoving(b)}
                  aria-label={`Unblock ${b.type} ${b.value}`}
                >
                  <Trash2 /> Unblock
                </Button>
              </td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <EmptyState icon={<ShieldBan />} title="Nothing blocked" />
      )}
      <ReasonDialog
        open={removing !== null}
        title="Unblock this value?"
        text="They will be able to sign up or post again."
        confirm="Unblock"
        onClose={() => setRemoving(null)}
        onConfirm={(why) => {
          if (!removing) return;
          setList((l) => l.filter((x) => x.id !== removing.id));
          log("Removed from blocklist", `${removing.type} ${removing.value}`, `Reason: ${why}`);
          setToast(`${removing.type} unblocked.`);
          setRemoving(null);
        }}
      />
    </>
  );
}
