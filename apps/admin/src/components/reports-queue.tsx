"use client";

import { Flag, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { cn } from "@tx/ui/cn";
import { REPORTS, findOrg, type ReportItem } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { ReasonDialog, Require, Toast } from "./bits";

const PRIORITY = {
  high: { label: "High", tone: "danger" },
  medium: { label: "Medium", tone: "warning" },
  low: { label: "Low", tone: "neutral" },
} as const;
const STATUS = { open: "Open", investigating: "Checking", closed: "Closed" } as const;
const ORDER = { high: 0, medium: 1, low: 2 };

/** A-19 / A-20: user reports. Advance-money scams and missing goods come first. */
export function ReportsQueue({ initialId }: { initialId?: string }) {
  return (
    <Require perm="trust:manage">
      <Body initialId={initialId} />
    </Require>
  );
}

function Body({ initialId }: { initialId?: string }) {
  const { log } = useAdmin();
  const [reports, setReports] = useState(REPORTS);
  const [tab, setTab] = useState<"active" | "closed">("active");
  const [selectedId, setSelectedId] = useState(initialId ?? REPORTS[0]?.id);
  const [closing, setClosing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const list = reports
    .filter((r) => (tab === "closed" ? r.status === "closed" : r.status !== "closed"))
    .sort((a, b) => ORDER[a.priority] - ORDER[b.priority]);
  const selected = reports.find((r) => r.id === selectedId);
  const target = selected ? findOrg(selected.targetOrgId) : undefined;
  const others = selected
    ? reports.filter((r) => r.targetOrgId === selected.targetOrgId && r.id !== selected.id)
    : [];
  const update = (id: string, patch: Partial<ReportItem>) =>
    setReports((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  return (
    <>
      <PageHeader
        title="Reports"
        description="What users reported. Handle high priority first: advance-money scams and missing goods."
      />
      <Toast text={toast} onClose={() => setToast(null)} />
      <Segmented
        label="Show reports"
        value={tab}
        onChange={setTab}
        className="mb-4"
        options={[
          {
            value: "active",
            label: "To handle",
            count: reports.filter((r) => r.status !== "closed").length,
          },
          {
            value: "closed",
            label: "Closed",
            count: reports.filter((r) => r.status === "closed").length,
          },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <ul className="space-y-2" aria-label="Reports">
          {list.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => setSelectedId(r.id)}
                aria-current={r.id === selectedId ? "true" : undefined}
                className={cn(
                  "w-full rounded-card border bg-white p-4 text-left shadow-card",
                  r.id === selectedId
                    ? "border-brand-500 ring-2 ring-brand-100"
                    : "border-line hover:border-brand-300",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <Badge tone={PRIORITY[r.priority].tone}>{PRIORITY[r.priority].label}</Badge>
                  <span className="text-xs text-ink-muted">{r.at}</span>
                </span>
                <span className="mt-2 block font-semibold text-ink">{r.reason}</span>
                <span className="block text-sm text-ink-muted">
                  {findOrg(r.targetOrgId)?.name} · {STATUS[r.status]}
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 ? <EmptyState icon={<Flag />} title="Nothing here" /> : null}
        </ul>

        {selected ? (
          <Card className="self-start p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={PRIORITY[selected.priority].tone}>
                {PRIORITY[selected.priority].label} priority
              </Badge>
              <Badge tone="neutral">{STATUS[selected.status]}</Badge>
              <span className="text-sm text-ink-muted">
                {selected.id} · {selected.at}
              </span>
            </div>
            <h2 className="mt-3 text-xl font-bold text-ink">{selected.reason}</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-ink-muted">Reported</dt>
                <dd className="font-medium text-ink">
                  <Link
                    href={`/orgs/${selected.targetOrgId}`}
                    className="text-brand-700 hover:underline"
                  >
                    {target?.name}
                  </Link>{" "}
                  · {selected.target}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-muted">Reported by</dt>
                <dd className="font-medium text-ink">{selected.by}</dd>
              </div>
            </dl>
            <blockquote className="mt-4 rounded-xl bg-canvas px-4 py-3 text-ink-soft">
              “{selected.text}”
            </blockquote>
            {others.length ? (
              <p className="mt-3 text-sm font-medium text-warning">
                {others.length} other {others.length === 1 ? "report" : "reports"} against{" "}
                {target?.name}: {others.map((o) => o.id).join(", ")}
              </p>
            ) : null}
            {selected.status !== "closed" ? (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                {selected.status === "open" ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      update(selected.id, { status: "investigating" });
                      log("Started checking report", `${selected.id} (${target?.name})`);
                    }}
                  >
                    <Search /> I am checking this
                  </Button>
                ) : null}
                <Button onClick={() => setClosing(true)}>Close with outcome</Button>
                <Link
                  href={`/orgs/${selected.targetOrgId}`}
                  className="self-center text-sm font-semibold text-brand-700 hover:underline"
                >
                  Open account to suspend or ban
                </Link>
              </div>
            ) : null}
          </Card>
        ) : null}
      </div>
      <ReasonDialog
        open={closing}
        title="Close this report?"
        text="Write what you found and what you did. This goes in the audit log."
        confirm="Close report"
        onClose={() => setClosing(false)}
        onConfirm={(reason) => {
          if (!selected) return;
          update(selected.id, { status: "closed" });
          log("Closed report", `${selected.id} (${target?.name})`, `Outcome: ${reason}`);
          setToast(`${selected.id} closed.`);
          setClosing(false);
        }}
      />
    </>
  );
}
