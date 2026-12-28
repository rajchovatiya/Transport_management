"use client";

import { KeyRound, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@tx/ui/button";
import { Field, Input } from "@tx/ui/field";

/** A-01 + A-02: email and password, then a 6-digit code from an authenticator app. */
export function AdminLoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  function signIn(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter your work email.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    setError(null);
    setStep("code");
  }

  function verify(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code))
      return setError("Enter the 6-digit code from your authenticator app.");
    setError(null);
    router.push("/");
  }

  if (step === "code") {
    return (
      <form onSubmit={verify} noValidate>
        <p className="flex items-center gap-2 font-semibold text-ink">
          <ShieldCheck className="size-5 text-brand-600" aria-hidden /> Two-step check
        </p>
        <p className="mt-1 mb-4 text-sm text-ink-muted">
          Open your authenticator app and type the code for Transport Exchange Admin.
        </p>
        <Field label="6-digit code" htmlFor="code" error={error}>
          <Input
            id="code"
            icon={<KeyRound />}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="text-center text-xl tracking-[0.5em]"
            autoFocus
          />
        </Field>
        <Button type="submit" size="lg" full className="mt-5">
          Verify and open admin
        </Button>
        <button
          type="button"
          onClick={() => setStep("password")}
          className="mt-3 w-full text-sm font-semibold text-brand-700 hover:underline"
        >
          Back
        </button>
        <p className="mt-4 rounded-xl bg-brand-50 px-3 py-2 text-center text-sm text-brand-800">
          Preview: type any 6 digits.
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={signIn} noValidate className="grid gap-4">
      <Field label="Work email" htmlFor="email">
        <Input
          id="email"
          type="email"
          icon={<Mail />}
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@company.in"
          autoFocus
        />
      </Field>
      <Field label="Password" htmlFor="password" error={error}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" full>
        Continue
      </Button>
      <p className="text-center text-sm text-ink-muted">
        Preview: any email and an 8-character password.
      </p>
    </form>
  );
}
