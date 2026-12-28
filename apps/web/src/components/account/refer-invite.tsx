"use client";

import { Check, Copy, MessageCircle, UserPlus, Users } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { useRole } from "@/components/app/role-context";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { PageHeader, StatCard } from "@tx/ui/misc";
import type { Role } from "@/lib/types";

const INFO: Record<
  Role,
  {
    code: string;
    who: string;
    goal: string;
    invited: number;
    joined: number;
    people: Array<{ name: string; when: string; joined: boolean }>;
  }
> = {
  agency: {
    code: "BHARAT24",
    who: "other transporters and drivers",
    goal: "Invite 3 drivers",
    invited: 6,
    joined: 2,
    people: [
      { name: "Suresh (owner-driver)", when: "Joined 3 days ago", joined: true },
      { name: "Kutch Cargo Movers", when: "Joined last week", joined: true },
      { name: "+91 97••• ••118", when: "Invited 2 days ago", joined: false },
    ],
  },
  driver: {
    code: "RAVI5678",
    who: "driver friends",
    goal: "Invite 3 drivers",
    invited: 3,
    joined: 1,
    people: [
      { name: "Gurpreet (owner-driver)", when: "Joined yesterday", joined: true },
      { name: "+91 99••• ••240", when: "Invited 4 days ago", joined: false },
    ],
  },
  customer: {
    code: "PATEL42",
    who: "other businesses that send goods",
    goal: "Invite 3 businesses",
    invited: 2,
    joined: 1,
    people: [{ name: "Halar Polymers", when: "Joined last week", joined: true }],
  },
};

/** S-74: share a personal invite link. Free launch: no money rewards. */
export function ReferInvite() {
  const { role } = useRole();
  const info = INFO[role];
  const [copied, setCopied] = useState(false);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const link = `${origin}/invite/${info.code}`;
  const message = `I use Transport Exchange to find ${role === "customer" ? "trucks" : "loads"} for free. Join here: ${link}`;
  const goalCount = Math.min(info.joined, 3);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Invite friends"
        description={`More trucks and loads here means more business for everyone. Invite ${info.who}.`}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <p className="text-sm font-semibold text-ink-muted">Your invite link</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <input
                readOnly
                value={link}
                aria-label="Your invite link"
                className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-canvas px-4 text-ink"
                onFocus={(e) => e.currentTarget.select()}
              />
              <Button variant="outline" size="lg" onClick={copy}>
                {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              Your code: <span className="font-semibold text-ink">{info.code}</span>
            </p>
            <ButtonLink
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
              size="lg"
              className="mt-4"
            >
              <MessageCircle /> Share on WhatsApp
            </ButtonLink>
          </Card>
          <Card>
            <CardHeader title="People you invited" />
            <ul className="divide-y divide-line">
              {info.people.map((p) => (
                <li key={p.name} className="flex items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="font-semibold text-ink">{p.name}</p>
                    <p className="text-sm text-ink-muted">{p.when}</p>
                  </div>
                  <span
                    className={
                      p.joined ? "text-sm font-semibold text-success" : "text-sm text-ink-muted"
                    }
                  >
                    {p.joined ? "Joined" : "Not yet"}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <aside className="space-y-4">
          <StatCard label="Invited" value={info.invited} icon={<UserPlus />} />
          <StatCard label="Joined" value={info.joined} icon={<Users />} tone="success" />
          <Card className="p-5">
            <p className="font-semibold text-ink">{info.goal}</p>
            <div
              className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={3}
              aria-valuenow={goalCount}
              aria-label={info.goal}
            >
              <div
                className="h-full rounded-full bg-brand-600"
                style={{ width: `${(goalCount / 3) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              {goalCount} of 3 have joined. Thank you for growing the network.
            </p>
          </Card>
        </aside>
      </div>
    </>
  );
}
