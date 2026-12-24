"use client";

import {
  formatDate,
  formatDateRange,
  formatINR,
  formatVehicleNumber,
  formatWeight,
} from "@tx/utils";
import {
  CircleCheck,
  Eye,
  House,
  Inbox,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Share2,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Notice, PageHeader } from "@/components/ui/misc";
import { DRIVER_POST, LOADS_NEAR_DRIVER } from "@/lib/mock";
import { QuickAction } from "./shared";

export function DriverDashboard() {
  const [booked, setBooked] = useState(false);
  const post = DRIVER_POST;
  const shareText = `Empty truck available: ${post.from} to ${post.to}, ${formatDateRange(post.availableFrom, post.availableTo)}. ${post.vehicle}, ${formatVehicleNumber(post.vehicleNumber)}. Contact on Transport Exchange.`;

  return (
    <>
      <PageHeader
        title="Hello, Ravi"
        description="Your truck, your loads, all in one place."
        action={
          <ButtonLink href="/trucks/new" size="lg">
            <Plus /> Post my truck
          </ButtonLink>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-brand-600 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <Truck className="size-6" aria-hidden />
            <div>
              <p className="font-semibold">{formatVehicleNumber(post.vehicleNumber)}</p>
              <p className="text-sm text-brand-100">{post.vehicle}</p>
            </div>
          </div>
          {booked ? (
            <Badge tone="success" className="bg-white">
              <CircleCheck aria-hidden /> Marked as booked
            </Badge>
          ) : (
            <Badge className="bg-white/15 text-white">Posted {post.postedAgo}</Badge>
          )}
        </div>
        <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="text-sm text-ink-muted">Empty truck going</p>
            <div className="mt-1">
              <RouteLine stops={[post.from, post.to]} size="lg" />
            </div>
            <p className="mt-2 text-ink-soft">
              Free {formatDateRange(post.availableFrom, post.availableTo)} · Expected{" "}
              <span className="font-semibold text-ink">{formatINR(post.expectedRate)}</span>
            </p>
            <p className="mt-3 flex flex-wrap gap-4 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Eye className="size-4" aria-hidden /> {post.views} people saw it
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Inbox className="size-4" aria-hidden /> {post.enquiries} enquiries
              </span>
            </p>
          </div>
          <div className="grid gap-2 sm:w-56">
            <ButtonLink
              variant="whatsapp"
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Share2 /> Share on WhatsApp
            </ButtonLink>
            <Button variant="outline" onClick={() => setBooked((b) => !b)}>
              {booked ? "Show it again" : "I got a load (hide post)"}
            </Button>
            <ButtonLink href="/posts/TP-3120" variant="ghost">
              Open post details
            </ButtonLink>
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <QuickAction
          href="/enquiries"
          icon={<Inbox />}
          title="My enquiries"
          text={`${post.enquiries} customers asked about your truck`}
        />
        <QuickAction
          href="/bookings/TX-2612-000123"
          icon={<Package />}
          title="My current trip"
          text="Morbi → Pune · On the way"
        />
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Loads near you"
          description={`Loads around ${post.from} for your ${post.vehicle}`}
          action={
            <Link
              href="/find-loads"
              className="text-sm font-semibold text-brand-700 hover:underline"
            >
              Find more
            </Link>
          }
        />
        <ul className="divide-y divide-line">
          {LOADS_NEAR_DRIVER.map((load) => (
            <li key={load.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                  {load.from} → {load.to}
                  {load.onWayHome ? (
                    <Badge tone="success">
                      <House aria-hidden /> On your way home
                    </Badge>
                  ) : null}
                </p>
                <p className="text-sm text-ink-muted">
                  {load.goods} · {formatWeight(load.weightKg)} · {formatDate(load.date)}
                </p>
              </div>
              <div className="text-right">
                <p className="tabular font-bold text-ink">{formatINR(load.budget)}</p>
                <p className="text-xs text-ink-muted">Customer&apos;s budget</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" aria-label="Call customer">
                  <Phone />
                </Button>
                <Button variant="whatsapp" size="sm">
                  <MessageCircle /> Chat
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Notice tone="info" className="mt-6" title="Tip: post your return trip early">
        Trucks posted 2–3 days before they are free get 3× more enquiries. Add the cities you pass
        through so more customers can find you.
      </Notice>
    </>
  );
}
