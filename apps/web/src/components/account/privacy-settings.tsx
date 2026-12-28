"use client";

import { Download, LogOut, Monitor, Smartphone, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Dialog } from "@tx/ui/dialog";
import { Field, Input } from "@tx/ui/field";
import { Notice } from "@tx/ui/misc";
import { Switch } from "@tx/ui/switch";
import { SESSIONS } from "@/lib/account-data";

/** S-72: devices, data export, marketing consent and account deletion (DPDP Act). */
export function PrivacySettings() {
  const [sessions, setSessions] = useState(SESSIONS);
  const [marketing, setMarketing] = useState(false);
  const [showPhone, setShowPhone] = useState(true);
  const [exportAsked, setExportAsked] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const others = sessions.filter((s) => !s.current).length;

  return (
    <div className="space-y-6">
      {deleting ? (
        <Notice
          tone="warning"
          icon={<TriangleAlert />}
          title="Your account will be deleted in 7 days"
        >
          Your listings are hidden now. Log in again before then and tap “Keep my account” to stop
          it.
          <div className="mt-3">
            <Button size="sm" variant="outline" onClick={() => setDeleting(false)}>
              Keep my account
            </Button>
          </div>
        </Notice>
      ) : null}

      <Card>
        <CardHeader
          title="Logged-in devices"
          description="If you see a device you do not know, log it out."
          action={
            others > 0 ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSessions((list) => list.filter((s) => s.current))}
              >
                Log out all others
              </Button>
            ) : undefined
          }
        />
        <ul className="divide-y divide-line">
          {sessions.map((s) => {
            const Icon = s.device.includes("phone") ? Smartphone : Monitor;
            return (
              <li key={s.id} className="flex items-center gap-3 px-5 py-4">
                <Icon className="size-5 text-ink-muted" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{s.device}</p>
                  <p className="text-sm text-ink-muted">
                    {s.place} · {s.when}
                  </p>
                </div>
                {s.current ? (
                  <Badge tone="success">This device</Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSessions((list) => list.filter((x) => x.id !== s.id))}
                  >
                    <LogOut /> Log out
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="divide-y divide-line">
        <div className="p-5">
          <Switch
            checked={showPhone}
            onChange={setShowPhone}
            label="Show my number to logged-in users"
            description="Off: people can only send you an enquiry. You share your number when you reply."
          />
        </div>
        <div className="p-5">
          <Switch
            checked={marketing}
            onChange={setMarketing}
            label="Tips and offers"
            description="Occasional messages about new features. Booking and security messages are always sent."
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Your data" />
        <div className="space-y-5 px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-ink">Download my data</p>
              <p className="text-sm text-ink-muted">
                Your profile, listings, enquiries and bookings as a file. Ready within 48 hours.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={exportAsked}
              onClick={() => setExportAsked(true)}
            >
              <Download /> {exportAsked ? "Requested" : "Request file"}
            </Button>
          </div>
          {exportAsked ? (
            <p className="text-sm text-success">
              We will send a download link on email and in notifications.
            </p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <div>
              <p className="font-semibold text-danger">Delete my account</p>
              <p className="text-sm text-ink-muted">
                Removes your profile and listings. Booking records are kept as the law requires.
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              disabled={deleting}
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 /> Delete account
            </Button>
          </div>
        </div>
      </Card>

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account?">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (confirm.trim().toUpperCase() !== "DELETE") return;
            setDeleting(true);
            setDeleteOpen(false);
            setConfirm("");
          }}
        >
          <p className="text-ink-soft">
            Your profile and listings are hidden at once and deleted after 7 days. You can change
            your mind within those 7 days. Open bookings must be finished or cancelled first.
          </p>
          <Field label="Type DELETE to confirm" htmlFor="del-confirm" className="mt-4">
            <Input
              id="del-confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="off"
            />
          </Field>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Keep my account
            </Button>
            <Button
              type="submit"
              variant="danger"
              disabled={confirm.trim().toUpperCase() !== "DELETE"}
            >
              Delete in 7 days
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
