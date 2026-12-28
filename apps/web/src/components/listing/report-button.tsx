"use client";

import { CircleCheck, Flag } from "lucide-react";
import { useState } from "react";
import { Button } from "@tx/ui/button";
import { Dialog } from "@tx/ui/dialog";
import { ChoiceCard, Field, Textarea } from "@tx/ui/field";
import { cn } from "@/lib/cn";

const REASONS = [
  {
    value: "fake",
    title: "Fake or wrong listing",
    text: "Truck or load does not exist, or details are wrong",
  },
  {
    value: "advance",
    title: "Asked for advance or “token” money",
    text: "Before the truck reached pickup",
  },
  { value: "number", title: "Wrong or switched-off number", text: "" },
  { value: "rude", title: "Rude or abusive behaviour", text: "" },
  { value: "other", title: "Something else", text: "" },
];

/** S-68: report a listing, profile or load. Repeated reports hide it for admin review. */
export function ReportButton({ target, className }: { target: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const needsText = reason === "other";
  const ok = reason && (!needsText || text.trim().length >= 10);

  function close() {
    setOpen(false);
    if (sent) {
      setReason("");
      setText("");
      setSent(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-danger hover:underline",
          className,
        )}
      >
        <Flag className="size-4" aria-hidden /> Report {target}
      </button>
      <Dialog open={open} onClose={close} title={sent ? "Thank you" : `Report this ${target}`}>
        {sent ? (
          <div className="text-center">
            <CircleCheck className="mx-auto size-12 text-success" aria-hidden />
            <p className="mt-3 text-ink-soft">
              Our team checks every report within 24 hours. The other person is not told who
              reported them.
            </p>
            <Button className="mt-5" full onClick={close}>
              Close
            </Button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (ok) setSent(true);
            }}
          >
            <div role="radiogroup" aria-label="Reason" className="grid gap-2">
              {REASONS.map((r) => (
                <ChoiceCard
                  key={r.value}
                  checked={reason === r.value}
                  onSelect={() => setReason(r.value)}
                  title={r.title}
                  description={r.text || undefined}
                  className="py-3"
                />
              ))}
            </div>
            <Field
              label="Details"
              htmlFor="report-text"
              optional={!needsText}
              className="mt-4"
              hint={needsText ? "At least 10 characters." : undefined}
            >
              <Textarea
                id="report-text"
                maxLength={500}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What happened? Add the amount asked, if any."
              />
            </Field>
            <p className="mt-3 text-sm text-ink-muted">
              If someone threatened you or took money, also call the police helpline 112 or the
              cyber helpline 1930.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={close}>
                Not now
              </Button>
              <Button type="submit" variant="danger" disabled={!ok}>
                Send report
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
