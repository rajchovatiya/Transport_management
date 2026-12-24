import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/login-form";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Log in or sign up" };

export default function LoginPage() {
  return (
    <Container className="flex justify-center py-12 sm:py-16">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Log in or sign up</h1>
        <p className="mt-1 mb-6 text-ink-muted">
          Use your mobile number. New here? We create your account.
        </p>
        <LoginForm />
      </Card>
    </Container>
  );
}
