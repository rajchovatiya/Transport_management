"use client";

import { formatDate, formatDateRange, formatWeight } from "@tx/utils";
import { ArrowLeft, CalendarDays, Eye, Inbox, PackageSearch, Phone, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RoleGate } from "@/components/app/role-gate";
import { RouteLine } from "@/components/listing/bits";
import { SendQuoteDialog } from "@/components/listing/send-quote-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Avatar, Notice, PageHeader, StatCard } from "@/components/ui/misc";
import { findVehicle } from "@/lib/data";
import {
  daysFromToday,
  driverForVehicle,
  findFleetVehicle,
  matchLoadsForTruck,
  type BoardLoad,
  type TruckPostRecord,
} from "@/lib/carrier-data";
import { LoadRow } from "./load-row";
import {
  PostStatusBadge,
  postPriceText,
  postShareText,
  postStops,
  vehicleLine,
  whatsappShareUrl,
} from "./post-bits";

const ASKERS = [
  { name: "Sai Steel Traders", weightKg: 14000, when: "2 hours ago" },
  { name: "Om Engineering", weightKg: 6000, when: "5 hours ago" },
  { name: "Kaveri Foods", weightKg: 8000, when: "Yesterday" },
  { name: "Gokul Packaging", weightKg: 9000, when: "Yesterday" },
];

export function PostDetail({ initial }: { initial: TruckPostRecord }) {
  return (
    <RoleGate allow={[initial.owner]} title="Truck post">
      <PostDetailBody initial={initial} />
    </RoleGate>
  );
}

function PostDetailBody({ initial }: { initial: TruckPostRecord }) {
  const [post, setPost] = useState(initial);
  const [quoting, setQuoting] = useState<BoardLoad | null>(null);
  const [quoted, setQuoted] = useState<string[]>([]);

  const vehicle = findFleetVehicle(post.vehicleId);
  const type = findVehicle(vehicle?.typeCode);
  const driver = vehicle ? driverForVehicle(vehicle.id) : undefined;
  const stops = postStops(post);
  const daysLeft = daysFromToday(post.availableTo);
  const matches = matchLoadsForTruck({
    from: post.from,
    to: post.to,
    maxExtraKm: post.maxExtraKm,
    capacityKg: type?.capacityKg ?? 9000,
    availableFrom: post.availableFrom,
    availableTo: post.availableTo,
  }).slice(0, 5);
  const askers = ASKERS.slice(0, Math.min(post.enquiries, ASKERS.length));
  const live = post.status === "live";

  return (
    <>
      <PageHeader
        back={
          <Link
            href="/posts"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden /> All truck posts
          </Link>
        }
        title={`${post.from} → ${post.to}`}
        description={`${post.id} · ${vehicleLine(vehicle)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <PostStatusBadge status={post.status} />
            {live ? (
              <ButtonLink
                href={whatsappShareUrl(postShareText(post, vehicle))}
                target="_blank"
                rel="noopener noreferrer"
                variant="whatsapp"
              >
                <Share2 /> Share on WhatsApp
              </ButtonLink>
            ) : (
              <ButtonLink href={`/trucks/new?vehicle=${post.vehicleId}`}>
                Post this truck again
              </ButtonLink>
            )}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="People who saw it" value={post.views} icon={<Eye />} />
        <StatCard label="Enquiries" value={post.enquiries} icon={<Inbox />} tone="accent" />
        <StatCard label="Calls" value={post.calls} icon={<Phone />} tone="success" />
        <StatCard
          label="Days left"
          value={live ? Math.max(0, daysLeft) : "–"}
          hint={
            live
              ? `Free till ${formatDate(post.availableTo, { withYear: false })}`
              : "Not showing in search"
          }
          icon={<CalendarDays />}
          tone="warning"
        />
      </div>

      {live && post.needsCheck ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-warning-soft px-5 py-4">
          <div>
            <p className="font-semibold text-amber-950">Is this truck still free?</p>
            <p className="text-sm text-amber-900">
              Last confirmed {post.confirmed}. Confirm to keep it in search.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setPost({ ...post, needsCheck: false, confirmed: "Just now" })}>
              Yes, still free
            </Button>
            <Button
              variant="outline"
              onClick={() => setPost({ ...post, status: "booked", needsCheck: false })}
            >
              No, it got a load
            </Button>
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink-muted">Trip</h2>
            <div className="mt-3">
              <RouteLine stops={stops} size="lg" />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {(
                [
                  ["Free", formatDateRange(post.availableFrom, post.availableTo)],
                  ["Expected price", postPriceText(post)],
                  ["Extra distance", post.maxExtraKm ? `Up to ${post.maxExtraKm} km` : "No"],
                  ["Truck", type ? `${type.short}, ${vehicle?.body.toLowerCase()}` : "–"],
                  ["Can carry", type ? formatWeight(type.capacityKg) : "–"],
                  ["Driver", driver?.name ?? "Not assigned"],
                ] as const
              ).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <CardHeader
              title="Loads that fit this truck"
              description="Customers who need a truck on this route and these dates"
              action={
                <Link
                  href="/find-loads"
                  className="text-sm font-semibold text-brand-700 hover:underline"
                >
                  Find more
                </Link>
              }
            />
            {matches.length ? (
              <ul className="divide-y divide-line">
                {matches.map(({ load, extraKm }) => (
                  <li key={load.id}>
                    <LoadRow
                      load={load}
                      quoted={quoted.includes(load.id)}
                      onQuote={() => setQuoting(load)}
                      tag={
                        extraKm < 30 ? (
                          <Badge tone="success">On your route</Badge>
                        ) : (
                          <Badge tone="accent">+{extraKm} km</Badge>
                        )
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<PackageSearch />}
                title="No matching loads right now"
                text="We will tell you when a customer posts a load on this route."
              />
            )}
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <CardHeader title="Who asked about it" description={`${post.enquiries} enquiries`} />
            {askers.length ? (
              <ul className="divide-y divide-line">
                {askers.map((a, i) => (
                  <li key={a.name}>
                    <Link
                      href="/enquiries"
                      className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50"
                    >
                      <Avatar name={a.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-ink">{a.name}</span>
                        <span className="block truncate text-sm text-ink-muted">
                          {post.from} → {i === 0 ? post.to : (post.via[i - 1] ?? post.to)} ·{" "}
                          {formatWeight(a.weightKg)} · {a.when}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-ink-muted">
                No enquiries yet. Sharing the post on WhatsApp helps.
              </p>
            )}
          </Card>

          {live ? (
            <Card className="p-5">
              <p className="font-semibold text-ink">Got a load from somewhere else?</p>
              <p className="mt-1 text-sm text-ink-muted">
                Remove the post so customers don&apos;t call for a busy truck.
              </p>
              <div className="mt-4 grid gap-2">
                <Button
                  variant="outline"
                  onClick={() => setPost({ ...post, status: "booked", needsCheck: false })}
                >
                  Mark as got a load
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setPost({ ...post, status: "hidden", needsCheck: false })}
                >
                  Hide this post
                </Button>
              </div>
            </Card>
          ) : (
            <Notice tone="info" title="This post is not in search">
              Customers can&apos;t see it now. Post the truck again when it is free.
            </Notice>
          )}
        </aside>
      </div>

      <SendQuoteDialog
        open={quoting !== null}
        onClose={() => setQuoting(null)}
        suggested={quoting?.budget}
        summary={
          quoting
            ? `${quoting.from} → ${quoting.to} · ${formatWeight(quoting.weightKg)} · ${quoting.customer}`
            : undefined
        }
        onSend={() => {
          if (quoting) setQuoted((q) => [...q, quoting.id]);
          setQuoting(null);
        }}
      />
    </>
  );
}
