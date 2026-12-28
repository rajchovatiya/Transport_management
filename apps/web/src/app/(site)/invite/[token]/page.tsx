import { formatDate } from "@tx/utils";
import { CircleCheck, LinkIcon } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Avatar, Container } from "@tx/ui/misc";
import { ROLE_CAN, findInvite } from "@/lib/invite-data";

type Props = { params: Promise<{ token: string }> };

export const metadata: Metadata = { title: "You are invited", robots: { index: false } };

/** S-24: open an invite link, then log in with mobile to accept. */
export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const invite = findInvite(token);

  if (!invite) {
    return (
      <Container className="flex justify-center py-16">
        <Card className="w-full max-w-md p-8 text-center">
          <LinkIcon className="mx-auto size-12 text-ink-muted" aria-hidden />
          <h1 className="mt-4 text-xl font-bold text-ink">This invite link does not work</h1>
          <p className="mt-2 text-ink-muted">
            It may have expired or been cancelled. Ask the person who sent it for a new link.
          </p>
          <ButtonLink href="/login" variant="outline" className="mt-6">
            Sign up without an invite
          </ButtonLink>
        </Card>
      </Container>
    );
  }

  const loginHref = `/login?invite=${encodeURIComponent(invite.token)}`;

  return (
    <Container className="flex justify-center py-12 sm:py-16">
      <Card className="w-full max-w-md p-6 sm:p-8">
        <Avatar name={invite.business} size="lg" className="mx-auto" />
        {invite.kind === "team" ? (
          <>
            <h1 className="mt-4 text-center text-2xl font-bold tracking-tight text-ink">
              Join {invite.business} as{" "}
              {invite.role === "Driver" ? "a driver" : `${invite.role.toLowerCase()}`}
            </h1>
            <p className="mt-2 text-center text-ink-muted">
              {invite.from} invited you to their team. Link valid till {formatDate(invite.expires)}.
            </p>
            <p className="mt-6 text-sm font-semibold text-ink-muted">You will be able to:</p>
            <ul className="mt-2 space-y-2">
              {ROLE_CAN[invite.role].map((t) => (
                <li key={t} className="flex items-center gap-2 text-ink">
                  <CircleCheck className="size-5 shrink-0 text-success" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h1 className="mt-4 text-center text-2xl font-bold tracking-tight text-ink">
              {invite.from} from {invite.business} invited you
            </h1>
            <p className="mt-2 text-center text-ink-muted">
              {invite.audience === "customer"
                ? "Find trucks anywhere in India, compare prices and book directly. Free."
                : "Find loads for your trucks across India and get enquiries from customers. Free, no commission."}
            </p>
          </>
        )}
        <ButtonLink href={loginHref} size="lg" full className="mt-8">
          Accept and continue with mobile
        </ButtonLink>
        <p className="mt-3 text-center text-xs text-ink-muted">
          {invite.kind === "team"
            ? "Use the mobile number the invite was sent to. You can leave the team at any time."
            : "Your friend sees only that you joined, nothing else."}
        </p>
      </Card>
    </Container>
  );
}
