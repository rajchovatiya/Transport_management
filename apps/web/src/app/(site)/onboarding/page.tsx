import type { Metadata } from "next";
import { OnboardingForm } from "@/components/forms/onboarding-form";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Create your account" };

export default function OnboardingPage() {
  return (
    <Container className="flex justify-center py-12 sm:py-16">
      <Card className="w-full max-w-xl p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          Welcome! Let&apos;s set up your account
        </h1>
        <p className="mt-1 mb-6 text-ink-muted">
          It takes less than a minute. You can add more details later.
        </p>
        <OnboardingForm />
      </Card>
    </Container>
  );
}
