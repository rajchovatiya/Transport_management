"use client";

import { formatDate, formatINR } from "@tx/utils";
import { AlertTriangle, ArrowLeft, Ban, RotateCcw, StickyNote, Timer } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Field, Select, Textarea } from "@tx/ui/field";
import { Avatar, Notice } from "@tx/ui/misc";
import { BOOKINGS, MODERATION, REPORTS, type Org } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { ORG_TYPE_LABEL, OrgStatusBadge, Pii, ReasonDialog, Require, Toast } from "./bits";

type Action = "suspend" | "ban" | "restore" | null;

/** A-06: one business, everything in one place, with moderation actions. */
export function OrgDetail({ initial }: { initial: Org }) {
  return (
    <Require perm="orgs:read">
      <Body initial={initial} />
    </Require>
  );
}

function Body({ initial }: { initial: Org }) {
  const { can, log, audit } = useAdmin();
  const [org, setOrg] = useState(initial);
  const [action, setAction] = useState<Action>(null);
  const [days, setDays] = useState("7");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<Array<{ text: string; at: string }>>([
    { text: "Called owner on 20 Dec to explain truck post freshness. Was helpful.", at: "20 Dec" },
  ]);
  const [toast, setToast] = useState<string | null>(null);

  const bookings = BOOKINGS.filter((b) => b.customer === org.name || b.carrier === org.name);
  const reports = REPORTS.filter((r) => r.targetOrgId === org.id);
  const flagged = MODERATION.filter((m) => m.orgId === org.id);
  const history = audit.filter((a) => a.entity.includes(org.name));

  return (
    <>
      <Link
        href="/users"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Users & businesses
      </Link>
      <Toast text={toast} onClose={() => setToast(null)} />

      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Avatar name={org.name} size="lg" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink">{org.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <OrgStatusBadge status={org.status} />
                <Badge tone="brand">{ORG_TYPE_LABEL[org.type]}</Badge>
                <span className="text-sm text-ink-muted">
                  {org.city} · Joined {formatDate(org.joined)} · {org.id}
                </span>
              </div>
              <p className="mt-3 text-sm text-ink-soft">
                Owner: <span className="font-medium text-ink">{org.owner}</span> · Phone:{" "}
                <Pii
                  masked={org.phoneMasked}
                  full={`${org.phoneSample} (sample)`}
                  entity={org.name}
                />
              </p>
              {org.gstin ? <p className="mt-1 text-sm text-ink-soft">GSTIN: {org.gstin}</p> : null}
            </div>
          </div>
          {can("orgs:moderate") ? (
            <div className="flex flex-wrap gap-2">
              {org.status === "active" ? (
                <>
                  <Button variant="outline" onClick={() => setAction("suspend")}>
                    <Timer /> Suspend
                  </Button>
                  <Button variant="danger" onClick={() => setAction("ban")}>
                    <Ban /> Ban
                  </Button>
                </>
              ) : (
                <Button onClick={() => setAction("restore")}>
                  <RotateCcw /> Restore account
                </Button>
              )}
            </div>
          ) : null}
        </div>
        {org.statusNote ? (
          <Notice
            tone="warning"
            className="mt-5"
            title={org.status === "banned" ? "Banned" : "Suspended"}
          >
            {org.statusNote}
          </Notice>
        ) : null}
        {org.signals.length ? (
          <Notice
            tone="warning"
            icon={<AlertTriangle />}
            className="mt-5"
            title="Warning signs from automatic rules"
          >
            <ul className="list-disc pl-5">
              {org.signals.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Notice>
        ) : null}
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Trucks", org.trucks],
          ["Live listings", org.listings],
          ["Bookings", org.bookings],
          ["Rating", org.rating ? `${org.rating.toFixed(1)} ★` : "-"],
          ["Reports against", org.reportsAgainst],
        ].map(([label, value]) => (
          <div key={label} className="rounded-card border border-line bg-white p-4 shadow-card">
            <p className="text-sm text-ink-muted">{label}</p>
            <p className="tabular mt-1 text-2xl font-bold text-ink">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Team"
            description={`${org.members.length} ${org.members.length === 1 ? "person" : "people"}`}
          />
          <ul className="divide-y divide-line">
            {org.members.map((m) => (
              <li key={m.name} className="flex items-center justify-between px-5 py-3">
                <span className="font-medium text-ink">{m.name}</span>
                <span className="text-sm text-ink-muted">{m.role}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Reports and flags" />
          {reports.length || flagged.length ? (
            <ul className="divide-y divide-line">
              {reports.map((r) => (
                <li key={r.id} className="px-5 py-3">
                  <Link
                    href={`/trust/reports?id=${r.id}`}
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    {r.id}: {r.reason}
                  </Link>
                  <p className="text-sm text-ink-muted">
                    {r.target} · by {r.by} · {r.at}
                  </p>
                </li>
              ))}
              {flagged.map((m) => (
                <li key={m.id} className="px-5 py-3">
                  <Link href="/moderation" className="font-semibold text-brand-700 hover:underline">
                    {m.id}: {m.kind} flagged
                  </Link>
                  <p className="text-sm text-ink-muted">Rule: {m.rule}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-4 text-sm text-ink-muted">No reports or flags.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="Bookings" />
          {bookings.length ? (
            <ul className="divide-y divide-line">
              {bookings.map((b) => (
                <li
                  key={b.number}
                  className="flex flex-wrap items-center justify-between gap-2 px-5 py-3"
                >
                  <Link
                    href={`/bookings/${b.number}`}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    {b.number} · {b.from} → {b.to}
                  </Link>
                  <span className="text-sm text-ink-muted">
                    {formatINR(b.amount)} · {b.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-4 text-sm text-ink-muted">No bookings in the sample data.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="Internal notes" description="Only staff can see these" />
          <ul className="divide-y divide-line">
            {notes.map((nt) => (
              <li key={nt.text} className="px-5 py-3 text-sm">
                <p className="text-ink">{nt.text}</p>
                <p className="text-xs text-ink-muted">{nt.at}</p>
              </li>
            ))}
          </ul>
          {can("orgs:moderate") || can("pii:reveal") ? (
            <form
              className="border-t border-line px-5 py-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                setNotes((list) => [{ text: note.trim(), at: "Just now" }, ...list]);
                log("Added note", org.name, note.trim());
                setNote("");
              }}
            >
              <Field label="Add a note" htmlFor="note">
                <Textarea
                  id="note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="min-h-16"
                />
              </Field>
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                className="mt-2"
                disabled={!note.trim()}
              >
                <StickyNote /> Save note
              </Button>
            </form>
          ) : null}
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Admin history" description="From the audit log" />
        {history.length ? (
          <ul className="divide-y divide-line">
            {history.map((a) => (
              <li key={a.id} className="px-5 py-3 text-sm">
                <span className="font-semibold text-ink">{a.action}</span> by {a.actor} ·{" "}
                {formatDate(a.at)}
                {a.detail ? <p className="text-ink-muted">{a.detail}</p> : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-5 py-4 text-sm text-ink-muted">No admin actions yet.</p>
        )}
      </Card>

      <ReasonDialog
        open={action === "suspend"}
        title={`Suspend ${org.name}?`}
        text="Their listings are hidden and they cannot post or send enquiries until the suspension ends. They get a message with your reason."
        confirm="Suspend"
        onClose={() => setAction(null)}
        onConfirm={(reason) => {
          setOrg((o) => ({ ...o, status: "suspended", statusNote: `${days} days: ${reason}` }));
          log("Suspended account", org.name, `${days} days. Reason: ${reason}`);
          setToast(`${org.name} suspended for ${days} days.`);
          setAction(null);
        }}
      >
        <Field label="How long" htmlFor="days" className="mt-4">
          <Select id="days" value={days} onChange={(e) => setDays(e.target.value)}>
            <option value="1">1 day</option>
            <option value="3">3 days</option>
            <option value="7">7 days</option>
            <option value="30">30 days</option>
          </Select>
        </Field>
      </ReasonDialog>
      <ReasonDialog
        open={action === "ban"}
        title={`Ban ${org.name}?`}
        text="This closes the account for good and hides everything they posted. Use it for confirmed fraud. Then add their phone or UPI ID to the blocklist so they cannot come back."
        confirm="Ban account"
        danger
        onClose={() => setAction(null)}
        onConfirm={(reason) => {
          setOrg((o) => ({ ...o, status: "banned", statusNote: reason }));
          log("Banned account", org.name, `Reason: ${reason}`);
          setToast(`${org.name} banned. Add their phone to the blocklist if needed.`);
          setAction(null);
        }}
      />
      <ReasonDialog
        open={action === "restore"}
        title={`Restore ${org.name}?`}
        text="Their account works again. Hidden listings stay hidden until they post again."
        confirm="Restore"
        onClose={() => setAction(null)}
        onConfirm={(reason) => {
          setOrg((o) => ({ ...o, status: "active", statusNote: undefined }));
          log("Restored account", org.name, `Reason: ${reason}`);
          setToast(`${org.name} restored.`);
          setAction(null);
        }}
      />
    </>
  );
}
