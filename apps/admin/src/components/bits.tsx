"use client";

import { Eye, Lock } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Dialog } from "@tx/ui/dialog";
import { Field, Textarea } from "@tx/ui/field";
import { Card } from "@tx/ui/card";
import type { OrgStatus, OrgType } from "@/lib/data";
import { ROLES, type Permission } from "@/lib/roles";
import { useAdmin } from "./admin-context";
import { NAV } from "./shell";

/** Shows the page only when the preview role has the permission; otherwise says what this role can open. */
export function Require({ perm, children }: { perm: Permission; children: ReactNode }) {
  const { role, can } = useAdmin();
  if (can(perm)) return <>{children}</>;
  const allowed = NAV.flatMap((s) => s.items).filter((i) => can(i.perm));
  return (
    <Card className="mx-auto mt-8 max-w-lg p-8 text-center">
      <Lock className="mx-auto size-10 text-ink-muted" aria-hidden />
      <h1 className="mt-4 text-xl font-bold text-ink">Not available for {ROLES[role].label}</h1>
      <p className="mt-2 text-ink-muted">
        This page needs the permission “{perm}”. Ask a Super Admin if you need it.
      </p>
      {allowed.length ? (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {allowed.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className="rounded-full border border-line px-3 py-1.5 text-sm font-medium text-brand-700 hover:border-brand-300"
            >
              {i.label}
            </Link>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

export const ORG_TYPE_LABEL: Record<OrgType, string> = {
  customer: "Customer",
  agency: "Agency",
  driver: "Driver",
};

export function OrgStatusBadge({ status }: { status: OrgStatus }) {
  return status === "active" ? (
    <Badge tone="success">Active</Badge>
  ) : status === "suspended" ? (
    <Badge tone="warning">Suspended</Badge>
  ) : (
    <Badge tone="danger">Banned</Badge>
  );
}

/** Confirm a serious action and record why. Every admin write needs a reason. */
export function ReasonDialog({
  open,
  title,
  text,
  confirm,
  danger,
  onClose,
  onConfirm,
  children,
}: {
  open: boolean;
  title: string;
  text?: string;
  confirm: string;
  danger?: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  children?: ReactNode;
}) {
  const [reason, setReason] = useState("");
  const ok = reason.trim().length >= 5;
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!ok) return;
          onConfirm(reason.trim());
          setReason("");
        }}
      >
        {text ? <p className="text-ink-soft">{text}</p> : null}
        {children}
        <Field
          label="Reason (saved in the audit log)"
          htmlFor="reason"
          className="mt-4"
          hint="At least 5 characters."
        >
          <Textarea
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="min-h-20"
          />
        </Field>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant={danger ? "danger" : "primary"} disabled={!ok}>
            {confirm}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

/** Phone numbers are masked. Revealing needs permission and a reason, and is audited (docs/11 §5). */
export function Pii({ masked, full, entity }: { masked: string; full: string; entity: string }) {
  const { can, log } = useAdmin();
  const [shown, setShown] = useState(false);
  const [asking, setAsking] = useState(false);
  return (
    <span className="inline-flex items-center gap-2">
      <span className="tabular font-medium text-ink">{shown ? full : masked}</span>
      {!shown && can("pii:reveal") ? (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
        >
          <Eye className="size-4" aria-hidden /> Reveal
        </button>
      ) : null}
      <ReasonDialog
        open={asking}
        title="Reveal phone number?"
        text="Only reveal when you need to contact this person. Your name, time and reason are saved."
        confirm="Reveal"
        onClose={() => setAsking(false)}
        onConfirm={(reason) => {
          log("Revealed phone", entity, `Reason: ${reason}`);
          setShown(true);
          setAsking(false);
        }}
      />
    </span>
  );
}

/** Consistent table look for admin lists. */
export function DataTable({
  head,
  children,
  caption,
}: {
  head: Array<{ label: string; align?: "right" }>;
  children: ReactNode;
  caption: string;
}) {
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-white shadow-card">
      <table className="w-full min-w-[40rem] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-slate-50 text-left text-ink-muted">
            {head.map((h) => (
              <th
                key={h.label}
                scope="col"
                className={`px-4 py-3 font-semibold ${h.align === "right" ? "text-right" : ""}`}
              >
                {h.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Toast({ text, onClose }: { text: string | null; onClose: () => void }) {
  if (!text) return null;
  return (
    <div
      role="status"
      className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success"
    >
      {text}
      <button type="button" onClick={onClose} className="text-success underline">
        Close
      </button>
    </div>
  );
}
