"use client";

import { formatDate, formatTime } from "@tx/utils";
import { Download, History, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@tx/ui/button";
import { EmptyState } from "@tx/ui/empty-state";
import { Input, Select } from "@tx/ui/field";
import { PageHeader } from "@tx/ui/misc";
import type { AuditEntry } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { DataTable, Require } from "./bits";

const dayKey = (iso: string) =>
  new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

/** Quote every cell, and stop spreadsheet apps from running a cell as a formula. */
function csvCell(value: string) {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function toCsv(rows: AuditEntry[]) {
  const head = ["Time (IST)", "Staff", "Role", "Action", "On", "Details"];
  const lines = rows.map((r) =>
    [`${formatDate(r.at)} ${formatTime(r.at)}`, r.actor, r.role, r.action, r.entity, r.detail ?? ""]
      .map(csvCell)
      .join(","),
  );
  return [head.map(csvCell).join(","), ...lines].join("\r\n");
}

/** A-44: every admin action. Entries can be read and exported, never changed or deleted. */
export function AuditLog() {
  return (
    <Require perm="audit:read">
      <Body />
    </Require>
  );
}

function Body() {
  const { audit } = useAdmin();
  const [q, setQ] = useState("");
  const [actor, setActor] = useState("all");
  const [action, setAction] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const actors = [...new Set(audit.map((a) => a.actor))].sort();
  const actions = [...new Set(audit.map((a) => a.action))].sort();
  const words = q.trim().toLowerCase();
  const shown = audit.filter((a) => {
    const day = dayKey(a.at);
    return (
      (actor === "all" || a.actor === actor) &&
      (action === "all" || a.action === action) &&
      (!from || day >= from) &&
      (!to || day <= to) &&
      (!words || `${a.entity} ${a.detail ?? ""}`.toLowerCase().includes(words))
    );
  });

  function exportCsv() {
    const blob = new Blob(["\uFEFF" + toCsv(shown)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `audit-log-${dayKey(new Date().toISOString())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Every action by staff, newest first. Nobody can edit or delete entries. Kept online for 2 years, then archived."
        action={
          <Button variant="outline" onClick={exportCsv} disabled={shown.length === 0}>
            <Download /> Export CSV
          </Button>
        }
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto_auto]">
        <div>
          <label htmlFor="au-q" className="sr-only">
            Search
          </label>
          <Input
            id="au-q"
            type="search"
            icon={<Search />}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search account, booking or reason"
          />
        </div>
        <div>
          <label htmlFor="au-actor" className="sr-only">
            Staff
          </label>
          <Select id="au-actor" value={actor} onChange={(e) => setActor(e.target.value)}>
            <option value="all">All staff</option>
            {actors.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="au-action" className="sr-only">
            Action
          </label>
          <Select id="au-action" value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="all">All actions</option>
            {actions.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="au-from" className="text-sm text-ink-muted">
            From
          </label>
          <Input
            id="au-from"
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="au-to" className="text-sm text-ink-muted">
            To
          </label>
          <Input
            id="au-to"
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>
      <p className="mb-2 text-sm text-ink-muted" aria-live="polite">
        {shown.length} of {audit.length} entries
      </p>
      {shown.length ? (
        <DataTable
          caption="Audit log"
          head={[
            { label: "When" },
            { label: "Staff" },
            { label: "Action" },
            { label: "On" },
            { label: "Details" },
          ]}
        >
          {shown.map((a) => (
            <tr key={a.id} className="align-top">
              <td className="tabular px-4 py-3 whitespace-nowrap text-ink-soft">
                {formatDate(a.at, { withYear: false })}
                <span className="block text-xs text-ink-muted">{formatTime(a.at)}</span>
              </td>
              <td className="px-4 py-3">
                <span className="block font-medium text-ink">{a.actor}</span>
                <span className="text-xs text-ink-muted">{a.role}</span>
              </td>
              <td className="px-4 py-3 font-medium text-ink">{a.action}</td>
              <td className="px-4 py-3 text-ink-soft">{a.entity}</td>
              <td className="px-4 py-3 text-ink-soft">{a.detail ?? "-"}</td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <EmptyState
          icon={audit.length ? <Search /> : <History />}
          title="No entries match"
          text="Try fewer filters."
        />
      )}
    </>
  );
}
