"use client";

import { formatIndianMobile, isValidIndianMobile } from "@tx/utils";
import { ArrowLeft, KeyRound, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (step !== "otp" || seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [step, seconds]);

  function sendOtp(e: FormEvent) {
    e.preventDefault();
    if (!isValidIndianMobile(phone))
      return setError("Please enter a valid 10-digit Indian mobile number.");
    setError(null);
    setSeconds(30);
    setStep("otp");
  }

  function verify(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) return setError("Please enter the 6-digit code.");
    setError(null);
    router.push("/onboarding");
  }

  if (step === "phone") {
    return (
      <form onSubmit={sendOtp} noValidate>
        <Field
          label="Mobile number"
          htmlFor="phone"
          hint="We will send a 6-digit code by SMS. No password needed."
          error={error}
        >
          <div className="flex">
            <span className="flex h-12 items-center gap-1.5 rounded-l-xl border border-r-0 border-line bg-canvas px-3 font-semibold text-ink-soft">
              <Smartphone className="size-4" aria-hidden /> +91
            </span>
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              maxLength={11}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-l-none text-lg tracking-wide"
              autoFocus
            />
          </div>
        </Field>
        <Button type="submit" size="lg" full className="mt-5">
          Send code
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} noValidate>
      <button
        type="button"
        onClick={() => {
          setStep("phone");
          setOtp("");
          setError(null);
        }}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Change number
      </button>
      <p className="mb-4 text-ink-soft">
        Enter the 6-digit code sent to{" "}
        <span className="font-semibold text-ink">{formatIndianMobile(phone)}</span>
      </p>
      <Field label="Code" htmlFor="otp" error={error}>
        <Input
          id="otp"
          icon={<KeyRound />}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="• • • • • •"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          className="text-center text-xl tracking-[0.5em]"
          autoFocus
        />
      </Field>
      <p className="mt-2 text-sm text-ink-muted">
        {seconds > 0 ? (
          <>Didn&apos;t get it? You can ask for a new code in {seconds} s.</>
        ) : (
          <button
            type="button"
            className="font-semibold text-brand-700 hover:underline"
            onClick={() => setSeconds(30)}
          >
            Send a new code
          </button>
        )}
      </p>
      <Button type="submit" size="lg" full className="mt-5">
        Verify and continue
      </Button>
      <p className="mt-3 rounded-xl bg-brand-50 px-3 py-2 text-center text-sm text-brand-800">
        Preview: type any 6 digits. Real SMS codes arrive in M1.
      </p>
    </form>
  );
}
