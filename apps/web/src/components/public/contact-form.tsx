"use client";

import { isValidIndianMobile } from "@tx/utils";
import { CircleAlert, CircleCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Field, Input, Select, Textarea } from "@tx/ui/field";
import { Notice } from "@tx/ui/misc";

const TOPICS = [
  "Help with my account",
  "Problem with a booking",
  "Report fraud or a fake listing",
  "Suggestion",
  "Business or partnership",
  "Something else",
];

/** S-16: support request. In M6 this creates a ticket in the admin panel. */
export function ContactForm() {
  const [f, setF] = useState({
    name: "",
    phone: "",
    role: "customer",
    topic: TOPICS[0] ?? "",
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

  function submit(e: FormEvent) {
    e.preventDefault();
    if (f.name.trim().length < 2) return setError("Please enter your name.");
    if (!isValidIndianMobile(f.phone))
      return setError("Please enter a 10-digit mobile number so we can reply.");
    if (f.message.trim().length < 10)
      return setError("Please tell us a little more (at least 10 characters).");
    setError(null);
    setSent(true);
  }

  if (sent) {
    return (
      <Card className="p-8 text-center">
        <CircleCheck className="mx-auto size-14 text-success" aria-hidden />
        <p className="mt-3 text-xl font-semibold text-ink">Message sent</p>
        <p className="mt-1 text-ink-muted">
          Your ticket number is T-1043. We reply by SMS or WhatsApp on working days.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => {
            setSent(false);
            setF((x) => ({ ...x, message: "" }));
          }}
        >
          Send another message
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <form onSubmit={submit} noValidate className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name" htmlFor="c-name">
            <Input
              id="c-name"
              autoComplete="name"
              value={f.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </Field>
          <Field label="Mobile number" htmlFor="c-phone">
            <Input
              id="c-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={f.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="98765 43210"
            />
          </Field>
          <Field label="I am a" htmlFor="c-role">
            <Select id="c-role" value={f.role} onChange={(e) => set("role", e.target.value)}>
              <option value="customer">Customer (I send goods)</option>
              <option value="agency">Transport agency</option>
              <option value="driver">Truck driver / owner</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          <Field label="Topic" htmlFor="c-topic">
            <Select id="c-topic" value={f.topic} onChange={(e) => set("topic", e.target.value)}>
              {TOPICS.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field
          label="Message"
          htmlFor="c-message"
          hint="Add booking number, dates or amounts if you have them."
        >
          <Textarea
            id="c-message"
            maxLength={1000}
            value={f.message}
            onChange={(e) => set("message", e.target.value)}
            className="min-h-32"
          />
        </Field>
        {error ? <Notice tone="danger" icon={<CircleAlert />} title={error} /> : null}
        <div>
          <Button type="submit" size="lg">
            Send message
          </Button>
        </div>
        <p className="text-xs text-ink-muted">We use your number only to reply to this message.</p>
      </form>
    </Card>
  );
}
