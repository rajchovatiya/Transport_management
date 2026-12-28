"use client";

import { CircleCheck, LogOut } from "lucide-react";
import { useState } from "react";
import { ROLE_LABEL, useRole } from "@/components/app/role-context";
import { Badge } from "@tx/ui/badge";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Field, Input, Select } from "@tx/ui/field";
import { Notice } from "@tx/ui/misc";

const PEOPLE = {
  customer: { name: "Meena Patel", phone: "+91 98••• ••450", email: "" },
  agency: { name: "Vikram Bhatt", phone: "+91 98••• ••210", email: "" },
  driver: { name: "Ravi K.", phone: "+91 98••• ••775", email: "" },
} as const;

/** S-70: name, login phone, email and language. */
export function AccountSettings() {
  const { role } = useRole();
  return <Body key={role} role={role} />;
}

function Body({ role }: { role: keyof typeof PEOPLE }) {
  const person = PEOPLE[role];
  const [name, setName] = useState<string>(person.name);
  const [email, setEmail] = useState<string>(person.email);
  const [saved, setSaved] = useState(false);
  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <div className="space-y-6">
      {saved ? <Notice tone="success" icon={<CircleCheck />} title="Saved" /> : null}
      <Card>
        <CardHeader title="Your details" />
        <form
          className="grid gap-4 px-5 py-5"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim().length >= 2 && emailOk) setSaved(true);
          }}
        >
          <Field
            label="Your name"
            htmlFor="set-name"
            error={name.trim().length < 2 ? "Please enter your name." : undefined}
          >
            <Input
              id="set-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSaved(false);
              }}
            />
          </Field>
          <Field
            label="Mobile number (used to log in)"
            htmlFor="set-phone"
            hint="To change it, we send an OTP to the new number. Arrives with login in M1."
          >
            <div className="flex items-center gap-2">
              <Input id="set-phone" value={person.phone} readOnly className="flex-1" />
              <Badge tone="success">
                <CircleCheck aria-hidden /> Verified
              </Badge>
            </div>
          </Field>
          <Field
            label="Email"
            htmlFor="set-email"
            optional
            hint="For reports and booking records. We never show it to others."
            error={emailOk ? undefined : "Please check the email address."}
          >
            <Input
              id="set-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSaved(false);
              }}
              placeholder="name@company.in"
            />
          </Field>
          <Field label="Language" htmlFor="set-lang" hint="Hindi and Gujarati are planned.">
            <Select id="set-lang" defaultValue="en">
              <option value="en">English</option>
            </Select>
          </Field>
          <div>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader title="Account type" />
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5">
          <div>
            <p className="font-semibold text-ink">{ROLE_LABEL[role]}</p>
            <p className="text-sm text-ink-muted">
              {role === "agency"
                ? "Business details are on your business profile."
                : role === "driver"
                  ? "Truck and route details are on your profile."
                  : "You can post loads and book trucks."}
            </p>
          </div>
          {role !== "customer" ? (
            <ButtonLink href="/profile" variant="outline" size="sm">
              Open profile
            </ButtonLink>
          ) : null}
        </div>
      </Card>

      <Button variant="outline" disabled title="Login arrives in M1">
        <LogOut /> Log out
      </Button>
    </div>
  );
}
