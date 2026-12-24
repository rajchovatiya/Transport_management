import { formatDate, formatINR, formatWeight } from "@tx/utils";
import { ArrowRight, Inbox, Package, Truck } from "lucide-react";
import { RouteLine } from "@/components/listing/bits";
import { SearchForm } from "@/components/search/search-form";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { SAMPLE_BOOKING, SAMPLE_LOAD } from "@/lib/mock";
import { QuickAction } from "./shared";

export function CustomerDashboard() {
  const lowest = Math.min(...SAMPLE_LOAD.quotes.map((q) => q.amount));

  return (
    <>
      <PageHeader
        title="Hello, Meena"
        description="Patel Ceramics · Morbi. Find a truck or check your loads."
      />

      <Card className="p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold text-ink">Find a truck</h2>
        <SearchForm layout="wide" />
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink-muted">Your load · {SAMPLE_LOAD.id}</p>
            <Badge tone="accent">{SAMPLE_LOAD.quotes.length} quotes</Badge>
          </div>
          <div className="mt-3">
            <RouteLine stops={[SAMPLE_LOAD.from, SAMPLE_LOAD.to]} size="lg" />
          </div>
          <p className="mt-2 text-ink-soft">
            {SAMPLE_LOAD.goods} · {formatWeight(SAMPLE_LOAD.weightKg)} ·{" "}
            {formatDate(SAMPLE_LOAD.pickupDate)}
          </p>
          <p className="mt-3 text-ink">
            Lowest quote: <span className="tabular font-bold">{formatINR(lowest)}</span>
          </p>
          <ButtonLink href={`/loads/${SAMPLE_LOAD.id}`} className="mt-5 self-start">
            Compare quotes <ArrowRight />
          </ButtonLink>
        </Card>

        <Card className="flex flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-ink-muted">
              Booking · {SAMPLE_BOOKING.number}
            </p>
            <Badge tone="brand">{SAMPLE_BOOKING.statusLabel}</Badge>
          </div>
          <div className="mt-3">
            <RouteLine stops={[SAMPLE_BOOKING.from, SAMPLE_BOOKING.to]} size="lg" />
          </div>
          <p className="mt-2 text-ink-soft">
            {SAMPLE_BOOKING.carrier.name} · {SAMPLE_BOOKING.vehicle}
          </p>
          <p className="mt-3 text-ink">Last update: crossed Ahmedabad</p>
          <ButtonLink
            href={`/bookings/${SAMPLE_BOOKING.number}`}
            variant="outline"
            className="mt-5 self-start"
          >
            Track booking <ArrowRight />
          </ButtonLink>
        </Card>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <QuickAction
          href="/loads/new"
          icon={<Package />}
          title="Post a load"
          text="Let transporters send prices"
        />
        <QuickAction href="/enquiries" icon={<Inbox />} title="My enquiries" text="1 new reply" />
        <QuickAction
          href="/search"
          icon={<Truck />}
          title="Browse trucks"
          text="See all trucks on a route"
        />
      </div>
    </>
  );
}
