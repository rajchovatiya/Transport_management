import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/login-form";
import { Card } from "@tx/ui/card";
import { Container, Notice } from "@tx/ui/misc";
import { findInvite } from "@/lib/invite-data";

export const metadata: Metadata = { title: "Log in or sign up" };

type Props = { searchParams: Promise<{ invite?: string; ref?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { invite: token, ref } = await searchParams;
  const invite = findInvite(token ?? ref ?? "");
  const teamInvite = invite?.kind === "team" ? invite : null;
  return (
    <Container className="flex justify-center py-12 sm:py-16">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Log in or sign up</h1>
        <p className="mt-1 mb-6 text-ink-muted">
          Use your mobile number. New here? We create your account.
        </p>
        {invite ? (
          <Notice
            tone="info"
            className="mb-5"
            title={teamInvite ? `Joining ${teamInvite.business}` : `Invited by ${invite.from}`}
          >
            {teamInvite
              ? `You will join as ${teamInvite.role.toLowerCase()} after you log in.`
              : "Welcome! Sign up below. It is free."}
          </Notice>
        ) : null}
        <LoginForm next={teamInvite ? "/dashboard" : "/onboarding"} />
      </Card>
    </Container>
  );
}
