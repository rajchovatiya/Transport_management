"use client";

import { formatDate, formatINR } from "@tx/utils";
import { ArrowLeft, CircleCheck, FileText, Gavel } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Field, Textarea } from "@tx/ui/field";
import { Notice, PageHeader } from "@tx/ui/misc";
import { DISPUTES, ORGS, type Dispute } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { DataTable, ReasonDialog, Require, Toast } from "./bits";

const STATUS = {
  open: { label: "Open", tone: "accent" },
  mediating: { label: "Talking to both sides", tone: "brand" },
  resolved: { label: "Settled", tone: "success" },
} as const;

const orgId = (name: string) => ORGS.find((o) => o.name === name)?.id;

/** A-23: disputes list. */
export function DisputesList() {
  return (
    <Require perm="disputes:manage">
      <PageHeader
        title="Disputes"
        description="Problems on a booking that users could not settle themselves. We help both sides talk; we do not decide who pays."
      />
      <DataTable
        caption="Disputes"
        head={[
          { label: "Case" },
          { label: "Type" },
          { label: "Raised by" },
          { label: "Against" },
          { label: "Booking", align: "right" },
          { label: "Opened" },
          { label: "Status" },
        ]}
      >
        {DISPUTES.map((d) => (
          <tr key={d.id} className="hover:bg-slate-50">
            <th scope="row" className="px-4 py-3 text-left">
              <Link
                href={`/disputes/${d.id}`}
                className="font-semibold text-brand-700 hover:underline"
              >
                {d.id}
              </Link>
            </th>
            <td className="px-4 py-3 text-ink-soft">{d.type}</td>
            <td className="px-4 py-3 text-ink-soft">{d.raisedBy}</td>
            <td className="px-4 py-3 text-ink-soft">{d.against}</td>
            <td className="tabular px-4 py-3 text-right text-ink-soft">{formatINR(d.amount)}</td>
            <td className="px-4 py-3 text-ink-soft">{formatDate(d.opened)}</td>
            <td className="px-4 py-3">
              <Badge tone={STATUS[d.status].tone}>{STATUS[d.status].label}</Badge>
            </td>
          </tr>
        ))}
      </DataTable>
    </Require>
  );
}

/** A-24: case view with both statements, evidence, timeline, notes and outcome. */
export function DisputeDetail({ initial }: { initial: Dispute }) {
  return (
    <Require perm="disputes:manage">
      <DetailBody initial={initial} />
    </Require>
  );
}

function DetailBody({ initial }: { initial: Dispute }) {
  const { log } = useAdmin();
  const [d, setD] = useState(initial);
  const [note, setNote] = useState("");
  const [settling, setSettling] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const add = (text: string) =>
    setD((x) => ({ ...x, timeline: [...x.timeline, { at: "Just now", text }] }));

  return (
    <>
      <Link
        href="/disputes"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Disputes
      </Link>
      <PageHeader
        title={`${d.id}: ${d.type}`}
        description={`Booking ${d.booking} · ${formatINR(d.amount)} · opened ${formatDate(d.opened)}`}
        action={
          <Badge tone={STATUS[d.status].tone} className="px-3 py-1.5 text-sm">
            {STATUS[d.status].label}
          </Badge>
        }
      />
      <Toast text={toast} onClose={() => setToast(null)} />
      {d.outcome ? (
        <Notice tone="success" icon={<CircleCheck />} className="mb-5" title="Outcome">
          {d.outcome}
        </Notice>
      ) : null}
      <div className="grid gap-6 lg:grid-cols-2">
        {[
          { who: d.raisedBy, label: "Customer says", text: d.customerSays },
          { who: d.against, label: "Transporter says", text: d.transporterSays },
        ].map((s) => {
          const id = orgId(s.who);
          return (
            <Card key={s.label} className="p-5">
              <p className="text-sm font-semibold text-ink-muted">{s.label}</p>
              <p className="mt-1 font-semibold">
                {id ? (
                  <Link href={`/orgs/${id}`} className="text-brand-700 hover:underline">
                    {s.who}
                  </Link>
                ) : (
                  s.who
                )}
              </p>
              <blockquote className="mt-3 rounded-xl bg-canvas px-4 py-3 text-ink-soft">
                “{s.text}”
              </blockquote>
            </Card>
          );
        })}
        <Card>
          <CardHeader title="Evidence" />
          <ul className="divide-y divide-line">
            {d.evidence.map((e) => (
              <li key={e} className="flex items-center gap-3 px-5 py-3 text-ink">
                <FileText className="size-5 text-ink-muted" aria-hidden /> {e}
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <CardHeader title="Timeline" />
          <ol className="space-y-3 px-5 py-5">
            {d.timeline.map((t, i) => (
              <li key={`${t.at}-${i}`} className="flex gap-3">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand-600" aria-hidden />
                <span>
                  <span className="block text-ink">{t.text}</span>
                  <span className="text-xs text-ink-muted">{t.at}</span>
                </span>
              </li>
            ))}
          </ol>
          {d.status !== "resolved" ? (
            <form
              className="border-t border-line px-5 py-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                add(`Note: ${note.trim()}`);
                if (d.status === "open") setD((x) => ({ ...x, status: "mediating" }));
                log("Added dispute note", d.id, note.trim());
                setNote("");
              }}
            >
              <Field
                label="Add a mediation note"
                htmlFor="dnote"
                hint="Users never see these notes."
              >
                <Textarea
                  id="dnote"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="min-h-16"
                />
              </Field>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="submit" size="sm" variant="secondary" disabled={!note.trim()}>
                  Save note
                </Button>
                <Button size="sm" onClick={() => setSettling(true)}>
                  <Gavel /> Mark as settled
                </Button>
              </div>
            </form>
          ) : null}
        </Card>
      </div>
      <ReasonDialog
        open={settling}
        title="Mark as settled?"
        text="Write what both sides agreed. The outcome can affect the transporter's trust score."
        confirm="Mark settled"
        onClose={() => setSettling(false)}
        onConfirm={(outcome) => {
          setD((x) => ({
            ...x,
            status: "resolved",
            outcome,
            timeline: [...x.timeline, { at: "Just now", text: "Settled" }],
          }));
          log("Settled dispute", d.id, `Outcome: ${outcome}`);
          setToast(`${d.id} settled.`);
          setSettling(false);
        }}
      />
    </>
  );
}
