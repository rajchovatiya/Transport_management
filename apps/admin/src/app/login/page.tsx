import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { Card } from "@tx/ui/card";
import { AdminLoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-brand-950 px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
          <ShieldCheck className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Admin panel</h1>
        <p className="mt-1 mb-6 text-ink-muted">
          For Transport Exchange staff only. Every action is recorded.
        </p>
        <AdminLoginForm />
      </Card>
    </main>
  );
}
