"use client";

import { CircleCheck, Lock } from "lucide-react";
import { useState } from "react";
import { useRole } from "@/components/app/role-context";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Notice } from "@tx/ui/misc";
import { Switch } from "@tx/ui/switch";
import type { Role } from "@/lib/types";

type Channel = "whatsapp" | "sms" | "email" | "app";
const CHANNELS: Array<{ key: Channel; label: string }> = [
  { key: "whatsapp", label: "WhatsApp" },
  { key: "sms", label: "SMS" },
  { key: "email", label: "Email" },
  { key: "app", label: "In app" },
];

type Row = { key: string; label: string; hint?: string; locked?: boolean; on: Channel[] };

const ROWS: Record<Role, Row[]> = {
  customer: [
    { key: "quote", label: "New quote on my load", on: ["whatsapp", "app"] },
    { key: "reply", label: "Reply to my enquiry", on: ["whatsapp", "app"] },
    {
      key: "status",
      label: "Booking status updates",
      hint: "Truck assigned, loaded, delivered",
      on: ["whatsapp", "sms", "app"],
    },
    {
      key: "alert",
      label: "Truck alerts",
      hint: "New trucks on your saved routes",
      on: ["whatsapp", "app"],
    },
    { key: "review", label: "Review reminders", on: ["app"] },
    {
      key: "security",
      label: "Login and security",
      hint: "Always on, for your safety",
      locked: true,
      on: ["sms", "app"],
    },
  ],
  agency: [
    { key: "enquiry", label: "New enquiry", on: ["whatsapp", "app"] },
    { key: "accepted", label: "Quote accepted", on: ["whatsapp", "sms", "app"] },
    {
      key: "alert",
      label: "Load alerts",
      hint: "New loads on your saved routes",
      on: ["whatsapp", "app"],
    },
    {
      key: "check",
      label: "Truck post check",
      hint: "Is your truck still free?",
      on: ["whatsapp", "app"],
    },
    { key: "review", label: "New review", on: ["app", "email"] },
    { key: "report", label: "Weekly report", on: ["email"] },
    {
      key: "security",
      label: "Login and security",
      hint: "Always on, for your safety",
      locked: true,
      on: ["sms", "app"],
    },
  ],
  driver: [
    { key: "enquiry", label: "New enquiry", on: ["whatsapp", "app"] },
    { key: "accepted", label: "Quote accepted", on: ["whatsapp", "sms", "app"] },
    {
      key: "alert",
      label: "Loads on my way",
      hint: "New loads on your route home",
      on: ["whatsapp", "app"],
    },
    {
      key: "check",
      label: "Truck post check",
      hint: "Is your truck still free?",
      on: ["whatsapp", "app"],
    },
    { key: "review", label: "New review", on: ["app"] },
    {
      key: "security",
      label: "Login and security",
      hint: "Always on, for your safety",
      locked: true,
      on: ["sms", "app"],
    },
  ],
};

/** S-71: what reaches you, and where. */
export function NotificationSettings() {
  const { role } = useRole();
  return <Matrix key={role} rows={ROWS[role]} />;
}

function Matrix({ rows }: { rows: Row[] }) {
  const [state, setState] = useState(() =>
    Object.fromEntries(rows.map((r) => [r.key, new Set(r.on)])),
  );
  const [quiet, setQuiet] = useState(true);
  const [saved, setSaved] = useState(false);

  function toggle(row: string, ch: Channel, on: boolean) {
    setSaved(false);
    setState((s) => {
      const next = new Set(s[row]);
      if (on) next.add(ch);
      else next.delete(ch);
      return { ...s, [row]: next };
    });
  }

  return (
    <div className="space-y-6">
      {saved ? (
        <Notice tone="success" icon={<CircleCheck />} title="Notification settings saved" />
      ) : null}
      <Card>
        <CardHeader
          title="What to tell you, and where"
          description="WhatsApp messages start at launch (M7). Email and in-app come first."
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <caption className="sr-only">Notification channels for each event</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th scope="col" className="px-5 py-3 font-semibold text-ink-muted">
                  Event
                </th>
                {CHANNELS.map((c) => (
                  <th
                    key={c.key}
                    scope="col"
                    className="px-3 py-3 text-center font-semibold text-ink-muted"
                  >
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.key}>
                  <th scope="row" className="px-5 py-3 text-left font-medium text-ink">
                    <span className="inline-flex items-center gap-1.5">
                      {r.label}
                      {r.locked ? <Lock className="size-3.5 text-ink-muted" aria-hidden /> : null}
                    </span>
                    {r.hint ? (
                      <span className="block text-xs font-normal text-ink-muted">{r.hint}</span>
                    ) : null}
                  </th>
                  {CHANNELS.map((c) => (
                    <td key={c.key} className="px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        className="size-5 accent-brand-600 disabled:opacity-60"
                        aria-label={`${r.label} by ${c.label}`}
                        checked={state[r.key]?.has(c.key) ?? false}
                        disabled={r.locked}
                        onChange={(e) => toggle(r.key, c.key, e.target.checked)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card className="p-5">
        <Switch
          checked={quiet}
          onChange={(v) => {
            setQuiet(v);
            setSaved(false);
          }}
          label="Quiet hours: 10 pm to 7 am"
          description="No WhatsApp or SMS at night, except booking updates on a running trip."
        />
      </Card>
      <Button onClick={() => setSaved(true)}>Save</Button>
    </div>
  );
}
