"use client";

import { Check, ShieldCheck, Trash2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { MODERATION, findOrg, type ModItem } from "@/lib/data";
import { useAdmin } from "./admin-context";
import { ReasonDialog, Require, Toast } from "./bits";

type Kind = "all" | ModItem["kind"];

/** A-12: listings caught by automatic rules, with the rule that fired. */
export function ModerationQueue() {
  return (
    <Require perm="listings:moderate">
      <Body />
    </Require>
  );
}

function Body() {
  const { log } = useAdmin();
  const [items, setItems] = useState(MODERATION);
  const [kind, setKind] = useState<Kind>("all");
  const [removing, setRemoving] = useState<{ item: ModItem; suspend: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const shown = items.filter((i) => kind === "all" || i.kind === kind);
  const count = (k: Kind) => items.filter((i) => k === "all" || i.kind === k).length;
  const done = (id: string) => setItems((list) => list.filter((i) => i.id !== id));

  return (
    <>
      <PageHeader
        title="Moderation queue"
        description="Listings that automatic rules flagged. Check each one and decide. Oldest first is best."
      />
      <Toast text={toast} onClose={() => setToast(null)} />
      <Segmented
        label="Listing type"
        value={kind}
        onChange={setKind}
        className="mb-4"
        options={[
          { value: "all", label: "All", count: count("all") },
          { value: "Load post", label: "Loads", count: count("Load post") },
          { value: "Truck post", label: "Trucks", count: count("Truck post") },
          { value: "Regular route", label: "Routes", count: count("Regular route") },
          { value: "Profile", label: "Profiles", count: count("Profile") },
        ]}
      />
      <div className="space-y-4">
        {shown.map((m) => {
          const org = findOrg(m.orgId);
          return (
            <Card key={m.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="neutral">{m.kind}</Badge>
                    <span className="text-sm text-ink-muted">
                      {m.id} · flagged {m.flagged}
                    </span>
                  </div>
                  <p className="mt-2 text-lg font-semibold text-ink">{m.title}</p>
                  <p className="text-sm text-ink-soft">
                    By{" "}
                    <Link
                      href={`/orgs/${m.orgId}`}
                      className="font-medium text-brand-700 hover:underline"
                    >
                      {org?.name}
                    </Link>
                    {org && org.reportsAgainst > 0
                      ? ` · ${org.reportsAgainst} reports against them`
                      : ""}
                  </p>
                </div>
                <Badge tone="warning" className="px-3 py-1 text-sm">
                  <TriangleAlert aria-hidden /> {m.rule}
                </Badge>
              </div>
              <blockquote className="mt-4 rounded-xl border-l-4 border-amber-300 bg-warning-soft px-4 py-3 text-amber-950">
                “{m.excerpt}”
              </blockquote>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    done(m.id);
                    log(
                      "Approved listing",
                      `${m.kind} ${m.id} (${org?.name})`,
                      `Rule was: ${m.rule}`,
                    );
                    setToast(`${m.id} approved. It stays live.`);
                  }}
                >
                  <Check /> Looks fine, approve
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setRemoving({ item: m, suspend: false })}
                >
                  <Trash2 /> Remove and warn
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-danger"
                  onClick={() => setRemoving({ item: m, suspend: true })}
                >
                  Remove and suspend account
                </Button>
              </div>
            </Card>
          );
        })}
        {shown.length === 0 ? (
          <EmptyState
            icon={<ShieldCheck />}
            title="Queue is empty"
            text="Nothing waiting. New flags appear here automatically."
          />
        ) : null}
      </div>
      <ReasonDialog
        open={removing !== null}
        title={removing?.suspend ? "Remove and suspend for 7 days?" : "Remove and warn?"}
        text="The listing is hidden at once. The user gets a message with your reason so they can fix it."
        confirm={removing?.suspend ? "Remove and suspend" : "Remove listing"}
        danger
        onClose={() => setRemoving(null)}
        onConfirm={(reason) => {
          if (!removing) return;
          const { item, suspend } = removing;
          const org = findOrg(item.orgId);
          done(item.id);
          log(
            suspend ? "Removed listing and suspended" : "Removed listing",
            `${item.kind} ${item.id} (${org?.name})`,
            `Reason: ${reason}`,
          );
          setToast(
            suspend
              ? `${item.id} removed. ${org?.name} suspended for 7 days.`
              : `${item.id} removed. ${org?.name} was warned.`,
          );
          setRemoving(null);
        }}
      />
    </>
  );
}
