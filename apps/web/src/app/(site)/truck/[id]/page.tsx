import { formatDateRange, formatWeight } from "@tx/utils";
import { ArrowLeft, CircleCheck, Info } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/listing/contact-actions";
import { ReportButton } from "@/components/listing/report-button";
import { MatchTag, PriceTag, RouteLine, SafetyTip } from "@/components/listing/bits";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Avatar, Container, Notice, Rating } from "@tx/ui/misc";
import { findResult, parseSearchQuery, toSearchParams } from "@/lib/search";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TruckPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { query } = parseSearchQuery(await searchParams);
  const item = findResult(query, id);
  if (!item) notFound();

  const stops = [item.from, ...item.via, item.to];
  const details: Array<[string, string]> = [
    ["Truck type", item.vehicle.name],
    ["Body", item.body],
    ["Can carry", formatWeight(item.vehicle.capacityKg)],
    [
      item.schedule ? "Runs" : "Free on",
      item.schedule ??
        (item.availableFrom && item.availableTo
          ? formatDateRange(item.availableFrom, item.availableTo)
          : "Ask"),
    ],
    ["Truck's trip", `about ${item.tripKm.toLocaleString("en-IN")} km`],
    ["Posted", item.postedAgo],
  ];

  return (
    <Container className="py-8">
      <Link
        href={`/search?${toSearchParams(query)}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> Back to results
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <div>
            <MatchTag kind={item.kind} extraKm={item.extraKm} />
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {item.vehicle.short} · {item.body} · {item.from} → {item.to}
            </h1>
          </div>

          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink-muted">Route</h2>
            <div className="mt-3">
              <RouteLine stops={stops} highlight={[query.from, query.to]} size="lg" />
            </div>
            {item.kind === "extension" ? (
              <Notice
                tone="warning"
                icon={<Info />}
                className="mt-5"
                title="This truck can go a little extra"
              >
                It is going to {item.to}. The transporter is ready to drive up to {item.maxExtraKm}{" "}
                km more. Your destination {query.to} is about {item.extraKm} km extra.
              </Notice>
            ) : null}
            {item.kind === "on-route" ? (
              <Notice
                tone="info"
                icon={<Info />}
                className="mt-5"
                title="This truck passes your city"
              >
                It starts in {item.from} and goes through {query.from} on the way to {item.to}.
              </Notice>
            ) : null}
            {item.kind === "regular" ? (
              <Notice tone="info" icon={<Info />} className="mt-5" title="Regular route">
                This agency runs this route {item.schedule?.toLowerCase()}. Usually reaches in{" "}
                {item.transitDays}. Send an enquiry to book the next truck.
              </Notice>
            ) : null}
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink-muted">Truck details</h2>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-ink">What happens next?</h2>
            <ol className="mt-4 space-y-4">
              {[
                [
                  "Contact the transporter",
                  "Call, WhatsApp or send an enquiry with your goods details.",
                ],
                [
                  "Get a quote",
                  "The transporter sends the final price, what is included and how long it takes.",
                ],
                [
                  "Accept and track",
                  "Accept the quote to create a booking. You will see every update.",
                ],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{title}</p>
                    <p className="text-ink-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <PriceTag amount={item.price} basis={item.priceBasis} size="lg" align="left" />
            <p className="mt-3 text-sm text-ink-muted">
              For {query.from} → {query.to}, {formatWeight(query.weightKg)}. Ask the transporter for
              the final price.
            </p>
            <ContactActions
              layout="stack"
              className="mt-5"
              carrierName={item.carrier.name}
              replyMinutes={item.carrier.replyMinutes}
              trip={{ from: query.from, to: query.to, date: query.date, weightKg: query.weightKg }}
            />
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <Avatar name={item.carrier.name} />
              <div className="min-w-0">
                <p className="truncate font-semibold text-ink">{item.carrier.name}</p>
                <p className="text-sm text-ink-muted">
                  {item.carrier.kind === "agency" ? "Transport agency" : "Owner-driver"} ·{" "}
                  {item.carrier.city}
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2 text-sm text-ink-soft">
              <Rating value={item.carrier.rating} count={item.carrier.reviews} />
              <p className="flex items-center gap-2">
                <CircleCheck className="size-4 text-success" aria-hidden /> Phone number verified
              </p>
              <p>Replies in about {item.carrier.replyMinutes} minutes</p>
              <p>
                {item.carrier.completedTrips} trips completed · On the platform since{" "}
                {item.carrier.since}
              </p>
            </div>
            <ButtonLink href={`/t/${item.carrier.slug}`} variant="outline" full className="mt-4">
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
