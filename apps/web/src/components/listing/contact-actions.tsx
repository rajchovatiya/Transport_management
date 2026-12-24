"use client";

import { formatDate, formatWeight } from "@tx/utils";
import { CircleCheck, MessageCircle, Phone, Send } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { SafetyTip } from "./bits";

type Props = {
  carrierName: string;
  replyMinutes: number;
  trip: { from: string; to: string; date: string; weightKg: number };
  layout?: "row" | "stack";
  className?: string;
};

/**
 * Call / WhatsApp / Enquiry buttons.
 * Phone numbers are only shown to logged-in users (anti-spam, see docs/14 §4). In the preview we explain that.
 */
export function ContactActions({
  carrierName,
  replyMinutes,
  trip,
  layout = "row",
  className,
}: Props) {
  const [dialog, setDialog] = useState<"contact" | "enquiry" | null>(null);
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <>
      <div
        className={cn(
          "grid gap-2",
          layout === "row" ? "grid-cols-3 sm:flex sm:flex-wrap" : "grid-cols-1",
          className,
        )}
      >
        <Button variant="outline" onClick={() => setDialog("contact")} full={layout === "stack"}>
          <Phone /> Call
        </Button>
        <Button variant="whatsapp" onClick={() => setDialog("contact")} full={layout === "stack"}>
          <MessageCircle /> WhatsApp
        </Button>
        <Button
          onClick={() => {
            setSent(false);
            setDialog("enquiry");
          }}
          full={layout === "stack"}
        >
          <Send /> Enquiry
        </Button>
      </div>

      <Dialog
        open={dialog === "contact"}
        onClose={() => setDialog(null)}
        title="Log in to see the phone number"
      >
        <p className="text-ink-soft">
          To protect transporters from spam calls, phone numbers are shown only to people who have
          logged in with their mobile number. It takes 30 seconds.
        </p>
        <SafetyTip className="mt-4" />
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={() => setDialog(null)}>
            Not now
          </Button>
          <ButtonLink href="/login">Log in with mobile</ButtonLink>
        </div>
      </Dialog>

      <Dialog
        open={dialog === "enquiry"}
        onClose={() => setDialog(null)}
        title={sent ? "Enquiry sent" : `Send enquiry to ${carrierName}`}
      >
        {sent ? (
          <div className="text-center">
            <CircleCheck className="mx-auto size-14 text-success" aria-hidden />
            <p className="mt-3 text-lg font-semibold">Your enquiry has been sent</p>
            <p className="mt-1 text-ink-muted">
              {carrierName} usually replies in about {replyMinutes} minutes. We will notify you on
              WhatsApp and in your inbox.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => setDialog(null)}>
                Close
              </Button>
              <ButtonLink href="/enquiries">Go to my enquiries</ButtonLink>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-canvas p-4 text-sm">
              <div>
                <dt className="text-ink-muted">Route</dt>
                <dd className="font-semibold">
                  {trip.from} → {trip.to}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Date</dt>
                <dd className="font-semibold">{formatDate(trip.date)}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Weight</dt>
                <dd className="font-semibold">{formatWeight(trip.weightKg)}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Load type</dt>
                <dd className="font-semibold">Full truck</dd>
              </div>
            </dl>
            <Field label="Message" htmlFor="enquiry-message" optional className="mt-4">
              <Textarea
                id="enquiry-message"
                placeholder="e.g. Goods are packed in boxes. Loading from 9 am."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>
            <Button type="submit" size="lg" full className="mt-5">
              <Send /> Send enquiry
            </Button>
            <p className="mt-3 text-center text-xs text-ink-muted">
              In the real app you will log in first. Your number is shared only with this
              transporter.
            </p>
          </form>
        )}
      </Dialog>
    </>
  );
}
