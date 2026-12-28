import { formatINR, formatWeight } from "@tx/utils";
import { CalendarDays, Info, Repeat } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/listing/contact-actions";
import { ReportButton } from "@/components/listing/report-button";
import { RouteLine, SafetyTip } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Avatar, Container, Notice, Rating } from "@tx/ui/misc";
import { REGULAR_ROUTES, SAMPLE_TODAY, findRegularRoute, kmBetween } from "@/lib/carrier-data";
import { carrierBySlug, findVehicle } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

const ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const schedule = (days: string[]) =>
  days.length === 7 ? "Daily" : `Every ${ORDER.filter((d) => days.includes(d)).join(", ")}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const route = findRegularRoute((await params).id);
  return { title: route ? `Regular truck ${route.from} to ${route.to}` : "Regular route" };
}

/** Public page for one regular route (all sample routes belong to Bharat Roadlines). */
export default async function PublicRoutePage({ params }: Props) {
  const route = findRegularRoute((await params).id);
  if (!route) notFound();
  const carrier = carrierBySlug("bharat-roadlines");
  const vehicle = findVehicle(route.typeCode);
  const stops = [route.from, ...route.via, route.to];
  const km = kmBetween(route.from, route.to);
  const others = REGULAR_ROUTES.filter((r) => r.id !== route.id && r.active).slice(0, 4);
  const facts: Array<[string, string]> = [
    ["Runs", schedule(route.days)],
    ["Truck", vehicle ? `${vehicle.short}, ${route.body.toLowerCase()}` : route.body],
    ["Can carry", vehicle ? formatWeight(vehicle.capacityKg) : "-"],
    ["Distance", km ? `about ${km.toLocaleString("en-IN")} km` : "-"],
    [
      "Extra distance",
      route.maxExtraKm ? `Up to ${route.maxExtraKm} km off the route` : "Only on this route",
    ],
    ["Stops on the way", route.via.length ? route.via.join(", ") : "None"],
  ];

  return (
    <Container className="py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <div>
            <Badge tone="brand">
              <Repeat aria-hidden /> Regular route
            </Badge>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Regular truck: {route.from} → {route.to}
            </h1>
            <p className="mt-1 text-ink-muted">
              {schedule(route.days)} · {carrier.name}
            </p>
          </div>
          {!route.active ? (
            <Notice tone="warning" icon={<Info />} title="This route is paused">
              The transporter is not running it right now. Send an enquiry to ask when it starts
              again.
            </Notice>
          ) : null}
          <Card className="p-5 sm:p-6">
            <RouteLine stops={stops} size="lg" />
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 flex items-start gap-2 text-sm text-ink-soft">
              <CalendarDays className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden />
              Your goods can be picked up at {route.from} or any stop on the way, and dropped at any
              later stop.
            </p>
          </Card>
          {others.length ? (
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-ink">Other routes by {carrier.name}</h2>
              <ul className="mt-3 divide-y divide-line">
                {others.map((r) => (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <Link href={`/route/${r.id}`} className="hover:underline">
                      <RouteLine stops={[r.from, r.to]} />
                    </Link>
                    <span className="text-sm text-ink-muted">{schedule(r.days)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <p className="tabular text-2xl font-bold text-ink">
              {route.rate ? formatINR(route.rate) : "Ask for price"}
            </p>
            <p className="text-sm text-ink-muted">
              {route.rate ? "Full truck, usual price" : "Price depends on your goods"}
            </p>
            <ContactActions
              layout="stack"
              className="mt-5"
              carrierName={carrier.name}
              replyMinutes={carrier.replyMinutes}
              trip={{
                from: route.from,
                to: route.to,
                date: SAMPLE_TODAY,
                weightKg: vehicle?.capacityKg ?? 9000,
              }}
            />
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={carrier.name} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{carrier.name}</p>
                <p className="text-sm text-ink-muted">Transport agency · {carrier.city}</p>
              </div>
            </div>
            <Rating value={carrier.rating} count={carrier.reviews} className="mt-3" />
            <ButtonLink href={`/t/${carrier.slug}`} variant="outline" full className="mt-4">
              View full profile
            </ButtonLink>
          </Card>
          <SafetyTip />
          <ReportButton target="listing" className="px-1" />
        </aside>
      </div>
    </Container>
  );
}
