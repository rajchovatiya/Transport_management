"use client";

import { formatDate, formatWeight } from "@tx/utils";
import { Eye, Inbox, Package, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { RoleGate } from "@/components/app/role-gate";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { CUSTOMER_LOADS, type CustomerLoad } from "@/lib/account-data";
import { SAMPLE_LOAD } from "@/lib/mock";

const STATUS: Record<
  CustomerLoad["status"],
  { label: string; tone: "success" | "brand" | "neutral" }
> = {
  open: { label: "Open for quotes", tone: "success" },
  booked: { label: "Booked", tone: "brand" },
  closed: { label: "Closed", tone: "neutral" },
};

/** Customer: every load they posted, with quotes waiting. */
export function MyLoads() {
  return (
    <RoleGate allow={["customer"]} title="My loads">
      <LoadsBody />
    </RoleGate>
  );
}

function LoadsBody() {
  const [loads, setLoads] = useState(CUSTOMER_LOADS);
  const [tab, setTab] = useState<CustomerLoad["status"]>("open");
  const shown = loads.filter((l) => l.status === tab);
  const count = (t: CustomerLoad["status"]) => loads.filter((l) => l.status === t).length;

  return (
    <>
      <PageHeader
        title="My loads"
        description="Loads you posted. Transporters on your route see them and send you prices."
        action={
          <ButtonLink href="/loads/new" size="lg">
            <Plus /> Post a load
          </ButtonLink>
        }
      />
      <Segmented
        label="Show loads"
        value={tab}
        onChange={setTab}
        options={[
          { value: "open", label: "Open", count: count("open") },
          { value: "booked", label: "Booked", count: count("booked") },
          { value: "closed", label: "Closed", count: count("closed") },
        ]}
      />
      <div className="mt-5 space-y-4">
        {shown.map((l) => {
          const hasPage = l.id === SAMPLE_LOAD.id;
          return (
            <Card key={l.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={STATUS[l.status].tone}>{STATUS[l.status].label}</Badge>
                <span className="text-sm text-ink-muted">
                  {l.id} · Posted {l.posted}
                </span>
              </div>
              <div className="mt-2">
                {hasPage ? (
                  <Link href={`/loads/${l.id}`} className="hover:underline">
                    <RouteLine stops={[l.from, l.to]} />
                  </Link>
                ) : (
                  <RouteLine stops={[l.from, l.to]} />
                )}
              </div>
              <p className="mt-1.5 text-sm text-ink-soft">
                {l.goods} · {formatWeight(l.weightKg)} · Pickup {formatDate(l.date)}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <Inbox className="size-4 text-ink-muted" aria-hidden /> {l.quotes}{" "}
                  {l.quotes === 1 ? "quote" : "quotes"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="size-4 text-ink-muted" aria-hidden /> {l.views} transporters saw
                  it
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                {l.status === "open" && hasPage ? (
                  <ButtonLink href={`/loads/${l.id}`} size="sm">
                    Compare {l.quotes} quotes
                  </ButtonLink>
                ) : null}
                {l.status === "open" && !hasPage ? (
                  <>
                    <span className="self-center text-sm text-ink-muted">No quotes yet.</span>
                    <ButtonLink
                      href={`/search?from=${l.from}&to=${l.to}&weight=${l.weightKg}`}
                      variant="secondary"
                      size="sm"
                    >
                      Find trucks yourself
                    </ButtonLink>
                  </>
                ) : null}
                {l.bookingNumber ? (
                  <ButtonLink href={`/bookings/${l.bookingNumber}`} variant="secondary" size="sm">
                    Open booking
                  </ButtonLink>
                ) : null}
                {l.status === "open" ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setLoads((list) =>
                        list.map((x) => (x.id === l.id ? { ...x, status: "closed" } : x)),
                      )
                    }
                  >
                    Close load
                  </Button>
                ) : null}
                {l.status === "closed" ? (
                  <ButtonLink
                    href={`/loads/new?from=${l.from}&to=${l.to}`}
                    variant="secondary"
                    size="sm"
                  >
                    Post again
                  </ButtonLink>
                ) : null}
              </div>
            </Card>
          );
        })}
        {shown.length === 0 ? (
          <EmptyState
            icon={<Package />}
            title={
              tab === "open"
                ? "No open loads"
                : tab === "booked"
                  ? "No booked loads"
                  : "No closed loads"
            }
            text={
              tab === "open"
                ? "Post a load and transporters on your route will send you prices."
                : undefined
            }
            action={
              tab === "open" ? (
                <ButtonLink href="/loads/new">
                  <Plus /> Post a load
                </ButtonLink>
              ) : undefined
            }
          />
        ) : null}
      </div>
    </>
  );
}
