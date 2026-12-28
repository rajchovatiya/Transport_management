"use client";

import { Lock, Save } from "lucide-react";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Input } from "@tx/ui/field";
import { PageHeader } from "@tx/ui/misc";
import { Switch } from "@tx/ui/switch";
import { FLAGS, SETTINGS, type Flag } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { ReasonDialog, Require, Toast } from "./bits";

type Row = (typeof SETTINGS.limits)[number];

const GROUPS: Array<{ key: keyof typeof SETTINGS; title: string; text: string }> = [
  {
    key: "limits",
    title: "Limits",
    text: "Stops spam and number scraping. Until verification arrives (Phase 1.5) everyone gets these limits.",
  },
  {
    key: "expiry",
    title: "Post expiry",
    text: "Keeps listings fresh, so searches show trucks that are really free.",
  },
  {
    key: "matching",
    title: "Matching",
    text: "How far from the route a truck or load can be and still show up. Used from M4.",
  },
  {
    key: "safety",
    title: "Safety rules",
    text: "When the system hides listings or slows down new accounts automatically.",
  },
];

const ALL: Row[] = [
  ...SETTINGS.limits,
  ...SETTINGS.expiry,
  ...SETTINGS.matching,
  ...SETTINGS.safety,
];

/** A-38 / A-39: platform settings and switches. Super Admin only; every change needs a reason. */
export function SettingsAdmin() {
  return (
    <Require perm="settings:write">
      <Body />
    </Require>
  );
}

function Body() {
  const { log } = useAdmin();
  const [saved, setSaved] = useState(() => Object.fromEntries(ALL.map((r) => [r.key, r.value])));
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(ALL.map((r) => [r.key, String(r.value)])),
  );
  const [flags, setFlags] = useState(FLAGS);
  const [confirming, setConfirming] = useState(false);
  const [flagChange, setFlagChange] = useState<{ flag: Flag; on: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const invalid = ALL.filter((r) => !/^\d+$/.test(draft[r.key] ?? "") || Number(draft[r.key]) <= 0);
  const changes = ALL.filter((r) => !invalid.includes(r) && Number(draft[r.key]) !== saved[r.key]);

  return (
    <>
      <PageHeader
        title="Settings & switches"
        description="Rules for the whole website. Changes apply at once to everyone, so each one needs a reason."
      />
      <Toast text={toast} onClose={() => setToast(null)} />
      <div className="grid gap-6 lg:grid-cols-2">
        {GROUPS.map((g) => (
          <Card key={g.key}>
            <CardHeader title={g.title} description={g.text} />
            <div className="divide-y divide-line">
              {SETTINGS[g.key].map((r) => {
                const bad = invalid.includes(r);
                return (
                  <div key={r.key} className="px-5 py-3">
                    <label htmlFor={`set-${r.key}`} className="block text-sm font-medium text-ink">
                      {r.label}
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <Input
                        id={`set-${r.key}`}
                        inputMode="numeric"
                        value={draft[r.key] ?? ""}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, [r.key]: e.target.value.replace(/\D/g, "") }))
                        }
                        aria-invalid={bad || undefined}
                        className="h-10 w-24 text-right"
                      />
                      <span className="text-sm text-ink-muted">{r.unit}</span>
                      {Number(draft[r.key]) !== saved[r.key] && !bad ? (
                        <Badge tone="accent">Changed</Badge>
                      ) : null}
                    </div>
                    {bad ? (
                      <p className="mt-1 text-sm font-medium text-danger">
                        Enter a number above 0.
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button
          size="lg"
          disabled={changes.length === 0 || invalid.length > 0}
          onClick={() => setConfirming(true)}
        >
          <Save /> Save{" "}
          {changes.length
            ? `${changes.length} ${changes.length === 1 ? "change" : "changes"}`
            : "changes"}
        </Button>
        {changes.length ? (
          <Button
            variant="ghost"
            onClick={() =>
              setDraft(Object.fromEntries(ALL.map((r) => [r.key, String(saved[r.key])])))
            }
          >
            Undo changes
          </Button>
        ) : null}
      </div>

      <Card className="mt-8">
        <CardHeader
          title="Feature switches"
          description="Turn finished features on or off without a new release. Locked ones are not built yet."
        />
        <ul className="divide-y divide-line">
          {flags.map((f) => (
            <li key={f.key} className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="font-medium text-ink">{f.label}</p>
                <p className="text-sm text-ink-muted">{f.note}</p>
              </div>
              {f.ready ? (
                <Switch
                  checked={f.on}
                  aria-label={f.label}
                  onChange={(on) => setFlagChange({ flag: f, on })}
                />
              ) : (
                <Badge tone="neutral">
                  <Lock aria-hidden /> Not built yet
                </Badge>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <ReasonDialog
        open={confirming}
        title="Save these changes?"
        confirm="Save for everyone"
        onClose={() => setConfirming(false)}
        onConfirm={(reason) => {
          for (const r of changes)
            log(
              "Changed setting",
              r.label,
              `${saved[r.key]} → ${draft[r.key]} ${r.unit}. Reason: ${reason}`,
            );
          setSaved(Object.fromEntries(ALL.map((r) => [r.key, Number(draft[r.key])])));
          setToast("Settings saved.");
          setConfirming(false);
        }}
      >
        <ul className="mt-3 space-y-1 rounded-xl bg-canvas p-3 text-sm">
          {changes.map((r) => (
            <li key={r.key}>
              {r.label}: <strong className="tabular">{saved[r.key]}</strong> →{" "}
              <strong className="tabular">{draft[r.key]}</strong> {r.unit}
            </li>
          ))}
        </ul>
      </ReasonDialog>

      <ReasonDialog
        open={flagChange !== null}
        title={flagChange ? `Turn ${flagChange.on ? "on" : "off"} “${flagChange.flag.label}”?` : ""}
        text="This changes the website for every user straight away."
        confirm={flagChange?.on ? "Turn on" : "Turn off"}
        danger={flagChange?.on === false}
        onClose={() => setFlagChange(null)}
        onConfirm={(reason) => {
          if (!flagChange) return;
          const { flag, on } = flagChange;
          setFlags((l) => l.map((x) => (x.key === flag.key ? { ...x, on } : x)));
          log(on ? "Turned on switch" : "Turned off switch", flag.label, `Reason: ${reason}`);
          setToast(`${flag.label} is now ${on ? "on" : "off"}.`);
          setFlagChange(null);
        }}
      />
    </>
  );
}
