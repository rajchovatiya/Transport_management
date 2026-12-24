"use client";

import { formatDateRange } from "@tx/utils";
import { CircleHelp, Eye, Inbox, Megaphone, Phone, Plus, Share2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRole } from "@/components/app/role-context";
import { RouteLine } from "@/components/listing/bits";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice, PageHeader } from "@/components/ui/misc";
import { Segmented } from "@/components/ui/segmented";
import {
  findFleetVehicle,
  postsFor,
  type PostStatus,
  type TruckPostRecord,
} from "@/lib/carrier-data";
import {
  PostStatusBadge,
  postPriceText,
  postShareText,
  postStops,
  vehicleLine,
  whatsappShareUrl,
} from "./post-bits";

type Tab = "live" | "booked" | "ended";
const inTab = (status: PostStatus, tab: Tab) =>
  tab === "live"
    ? status === "live"
    : tab === "booked"
      ? status === "booked"
      : status === "expired" || status === "hidden";

export function PostsList() {
  const { role } = useRole();
  return <PostsListFor key={role} initial={postsFor(role)} />;
}

function PostsListFor({ initial }: { initial: TruckPostRecord[] }) {
  const [posts, setPosts] = useState(initial);
  const [tab, setTab] = useState<Tab>("live");

  const update = (id: string, patch: Partial<TruckPostRecord>) =>
    setPosts((list) => list.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const count = (t: Tab) => posts.filter((p) => inTab(p.status, t)).length;
  const toCheck = posts.filter((p) => p.status === "live" && p.needsCheck).length;
  const shown = posts.filter((p) => inTab(p.status, tab));

  return (
    <>
      <PageHeader
        title="Truck posts"
        description="Your empty trucks that customers can see. Keep them up to date to get more calls."
        action={
          <ButtonLink href="/trucks/new" size="lg">
            <Plus /> Post a truck
          </ButtonLink>
        }
      />

      {toCheck > 0 ? (
        <Notice
          tone="warning"
          icon={<CircleHelp />}
          className="mb-5"
          title={`${toCheck} ${toCheck === 1 ? "post needs" : "posts need"} a quick check`}
        >
          Are these trucks still free? Posts that are not confirmed for 3 days are hidden, so
          customers only see trucks that are really available.
        </Notice>
      ) : null}

      <Segmented
        label="Show posts"
        value={tab}
        onChange={setTab}
        options={[
          { value: "live", label: "Live", count: count("live") },
          { value: "booked", label: "Got a load", count: count("booked") },
          { value: "ended", label: "Ended", count: count("ended") },
        ]}
      />

      <div className="mt-5 space-y-4">
        {shown.map((post) => {
          const vehicle = findFleetVehicle(post.vehicleId);
          return (
            <Card key={post.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <PostStatusBadge status={post.status} />
                    <span className="text-sm text-ink-muted">
                      {post.id} · Posted {post.posted}
                    </span>
                  </div>
                  <Link href={`/posts/${post.id}`} className="mt-2 block hover:underline">
                    <RouteLine stops={postStops(post)} />
                  </Link>
                  <p className="mt-1.5 text-sm text-ink-soft">
                    {vehicleLine(vehicle)} · Free{" "}
                    {formatDateRange(post.availableFrom, post.availableTo)}
                    {post.maxExtraKm > 0 ? ` · Can go ${post.maxExtraKm} km extra` : ""}
                  </p>
                </div>
                <div className="text-right">
                  <p className="tabular text-lg font-bold text-ink">{postPriceText(post)}</p>
                  {post.price ? <p className="text-xs text-ink-muted">Expected price</p> : null}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="size-4 text-ink-muted" aria-hidden /> {post.views} views
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Inbox className="size-4 text-ink-muted" aria-hidden /> {post.enquiries} enquiries
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="size-4 text-ink-muted" aria-hidden /> {post.calls} calls
                </span>
              </div>

              {post.status === "live" && post.needsCheck ? (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-warning-soft px-4 py-3">
                  <p className="font-semibold text-amber-950">Is this truck still free?</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() => update(post.id, { needsCheck: false, confirmed: "Just now" })}
                    >
                      Yes, still free
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => update(post.id, { status: "booked", needsCheck: false })}
                    >
                      No, it got a load
                    </Button>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                <ButtonLink href={`/posts/${post.id}`} variant="secondary" size="sm">
                  Open
                </ButtonLink>
                {post.status === "live" ? (
                  <>
                    <ButtonLink
                      href={whatsappShareUrl(postShareText(post, vehicle))}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="outline"
                      size="sm"
                    >
                      <Share2 /> Share
                    </ButtonLink>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => update(post.id, { status: "booked" })}
                    >
                      Got a load
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => update(post.id, { status: "hidden" })}
                    >
                      Hide
                    </Button>
                  </>
                ) : (
                  <ButtonLink
                    href={`/trucks/new?vehicle=${post.vehicleId}`}
                    variant="outline"
                    size="sm"
                  >
                    Post this truck again
                  </ButtonLink>
                )}
                {post.status === "live" ? (
                  <span className="ml-auto self-center text-xs text-ink-muted">
                    Confirmed {post.confirmed}
                  </span>
                ) : null}
              </div>
            </Card>
          );
        })}

        {shown.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Megaphone />}
              title={
                tab === "live"
                  ? "No live posts"
                  : tab === "booked"
                    ? "No booked posts yet"
                    : "No ended posts"
              }
              text={
                tab === "live"
                  ? "Post an empty truck so customers can find it and call you."
                  : "Posts move here when they get a load or their dates pass."
              }
              action={
                tab === "live" ? (
                  <ButtonLink href="/trucks/new">
                    <Plus /> Post a truck
                  </ButtonLink>
                ) : undefined
              }
            />
          </Card>
        ) : null}
      </div>
    </>
  );
}
