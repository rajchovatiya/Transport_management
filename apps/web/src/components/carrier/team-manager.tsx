"use client";

import { isValidIndianMobile, maskIndianMobile } from "@tx/utils";
import { CircleCheck, Send, Trash2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Badge } from "@tx/ui/badge";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Dialog } from "@tx/ui/dialog";
import { ChoiceCard, Field, Input, Select } from "@tx/ui/field";
import { Avatar, Notice, PageHeader } from "@tx/ui/misc";
import { ROLE_INFO, TEAM, TEAM_INVITES, type TeamMember, type TeamRole } from "@/lib/carrier-data";

const OFFICE_ROLES: TeamRole[] = ["Manager", "Staff"];

export function TeamManager() {
  const [members, setMembers] = useState(TEAM);
  const [invites, setInvites] = useState(TEAM_INVITES);
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<TeamRole>("Staff");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [removing, setRemoving] = useState<TeamMember | null>(null);

  function invite(e: FormEvent) {
    e.preventDefault();
    if (!isValidIndianMobile(phone))
      return setError("Please enter a valid 10-digit mobile number.");
    setError(null);
    const masked = maskIndianMobile(phone);
    setInvites((list) => [
      { id: `i-${list.length + 2}`, phoneMasked: masked, role, sent: "Just now" },
      ...list,
    ]);
    setNotice(`Invite sent to ${masked} as ${role}. It is valid for 7 days.`);
    setPhone("");
  }

  return (
    <>
      <PageHeader
        title="Team"
        description="People in your office who can use this account. Each person logs in with their own mobile number."
      />
      {notice ? (
        <Notice tone="success" icon={<CircleCheck />} className="mb-5" title={notice} />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Members" description={`${members.length} people`} />
            <ul className="divide-y divide-line">
              {members.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <Avatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold text-ink">
                      {m.name} {m.isYou ? <Badge tone="brand">You</Badge> : null}
                    </p>
                    <p className="text-sm text-ink-muted">
                      {m.phoneMasked} · Active {m.lastActive.toLowerCase()}
                    </p>
                  </div>
                  {m.role === "Owner" ? (
                    <Badge tone="accent" className="px-3 py-1.5 text-sm">
                      Owner
                    </Badge>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="w-36">
                        <Select
                          aria-label={`Role of ${m.name}`}
                          value={m.role}
                          onChange={(e) => {
                            const next = e.target.value as TeamRole;
                            setMembers((list) =>
                              list.map((x) => (x.id === m.id ? { ...x, role: next } : x)),
                            );
                            setNotice(`${m.name} is now ${next}.`);
                          }}
                          className="h-10"
                        >
                          {OFFICE_ROLES.map((r) => (
                            <option key={r}>{r}</option>
                          ))}
                        </Select>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Remove ${m.name}`}
                        onClick={() => setRemoving(m)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Invites waiting" description="Not joined yet" />
            {invites.length ? (
              <ul className="divide-y divide-line">
                {invites.map((i) => (
                  <li key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                    <span className="flex-1 text-ink-soft">
                      <span className="font-semibold text-ink">{i.phoneMasked}</span> · {i.role} ·
                      sent {i.sent.toLowerCase()}
                    </span>
                    {i.token ? (
                      <ButtonLink href={`/invite/${i.token}`} variant="ghost" size="sm">
                        Open link
                      </ButtonLink>
                    ) : null}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setNotice(`Invite sent again to ${i.phoneMasked}.`)}
                    >
                      Resend
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setInvites((list) => list.filter((x) => x.id !== i.id))}
                    >
                      Cancel
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-ink-muted">No invites waiting.</p>
            )}
          </Card>
          <p className="text-sm text-ink-muted">
            Drivers are added on the{" "}
            <Link href="/drivers" className="font-semibold text-brand-700 hover:underline">
              Drivers page
            </Link>
            , so they can be given a truck.
          </p>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <h2 className="flex items-center gap-2 font-semibold text-ink">
              <UserPlus className="size-5 text-brand-600" aria-hidden /> Invite someone
            </h2>
            <form onSubmit={invite} noValidate className="mt-4 grid gap-4">
              <Field label="Mobile number" htmlFor="invite-phone" error={error}>
                <Input
                  id="invite-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </Field>
              <fieldset>
                <legend className="mb-1.5 text-sm font-semibold text-ink">Role</legend>
                <div role="radiogroup" className="grid gap-2">
                  {OFFICE_ROLES.map((r) => (
                    <ChoiceCard
                      key={r}
                      checked={role === r}
                      onSelect={() => setRole(r)}
                      title={r}
                      description={ROLE_INFO[r].summary}
                    />
                  ))}
                </div>
              </fieldset>
              <Button type="submit" full>
                <Send /> Send invite
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold text-ink">What each role can do</h2>
            <dl className="mt-3 space-y-3 text-sm">
              {(Object.keys(ROLE_INFO) as TeamRole[]).map((r) => (
                <div key={r}>
                  <dt className="font-semibold text-ink">{r}</dt>
                  <dd className="text-ink-muted">{ROLE_INFO[r].can.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </aside>
      </div>

      <Dialog open={removing !== null} onClose={() => setRemoving(null)} title="Remove from team?">
        {removing ? (
          <>
            <p className="text-ink-soft">
              {removing.name} will be logged out and can&apos;t use the business account anymore.
            </p>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <Button variant="outline" onClick={() => setRemoving(null)}>
                Keep
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setMembers((list) => list.filter((m) => m.id !== removing.id));
                  setNotice(`${removing.name} removed from the team.`);
                  setRemoving(null);
                }}
              >
                Yes, remove
              </Button>
            </div>
          </>
        ) : null}
      </Dialog>
    </>
  );
}
