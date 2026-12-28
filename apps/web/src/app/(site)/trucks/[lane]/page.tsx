import { formatINR } from "@tx/utils";
import { ArrowRight, Clock, IndianRupee, MapPinned, Package, Route, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq } from "@/components/public/faq";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { SafetyTip } from "@/components/listing/bits";
import { TruckCard } from "@/components/listing/truck-card";
import { ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Container, StatCard } from "@tx/ui/misc";
import { buildResults, parseSearchQuery } from "@/lib/search";
import {
  cityHref,
  laneHref,
  laneKm,
  lanePrices,
  parseLane,
  relatedLanes,
  transitDays,
} from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdString } from "@/lib/site";

type Props = { params: Promise<{ lane: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lane } = await params;
  const cities = parseLane(lane);
  if (!cities) return { title: "Truck route" };
  const { from, to } = cities;
  const km = laneKm(from, to);
  const low = lanePrices(km)[0];
  return {
    title: `${from.name} to ${to.name} truck booking`,
    description: `Find trucks from ${from.name} to ${to.name} (about ${km.toLocaleString("en-IN")} km). Compare transporters, see prices from ${low ? formatINR(low.min) : "the transporter"} and contact them directly. Free.`,
    alternates: { canonical: laneHref(from.name, to.name) },
  };
}

/** S-04: SEO lane page with live listings, prices and FAQs. */
export default async function LanePage({ params }: Props) {
  const { lane } = await params;
  const cities = parseLane(lane);
  if (!cities) notFound();
  const { from, to } = cities;
  const { query } = parseSearchQuery({ from: from.name, to: to.name, weight: "9000" });
  const results = buildResults(query);
  const items = results.groups.flatMap((g) => g.items).slice(0, 5);
  const km = laneKm(from, to);
  const days = transitDays(km);
  const prices = lanePrices(km);
  const lowest = prices[0];
  const searchHref = `/search?from=${from.name}&to=${to.name}`;
  const crumbs: Array<[string, string]> = [
    ["Home", "/"],
    [`Transporters in ${from.name}`, cityHref(from.name)],
    [`${from.name} to ${to.name}`, laneHref(from.name, to.name)],
  ];

  const faqs = [
    {
      q: `How much does a truck from ${from.name} to ${to.name} cost?`,
      a: `For about ${km.toLocaleString("en-IN")} km, a full truck usually costs ${lowest ? `${formatINR(lowest.min)} to ${formatINR(lowest.max)} for a ${lowest.vehicle.short}` : "depending on the truck"}. Bigger trucks cost more. Diesel, tolls and the season change the price, so ask two or three transporters for a quote.`,
    },
    {
      q: `How long does it take?`,
      a: `Usually ${days.toLowerCase()} after loading. Check the time with the transporter before you book.`,
    },
    {
      q: "Which truck should I book?",
      a: "Up to 4 tonnes: 14 ft truck. Up to 7 tonnes: 19 ft. Up to 15 tonnes: 24 ft. Light but bulky goods like cartons or furniture: a 32 ft container.",
    },
    {
      q: "Is it really free?",
      a: "Yes. Searching, posting loads and contacting transporters is free. You pay the transporter directly for the trip, never us.",
    },
    {
      q: "Do I need to pay an advance?",
      a: "Never pay before the truck reaches your pickup point. Many transporters take a part payment at loading and the rest at delivery.",
    },
  ];

  return (
    <Container className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(crumbs)) }}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-4xl">
        {from.name} to {to.name} truck booking
      </h1>
      <p className="mt-2 max-w-2xl text-lg text-ink-soft">
        Trucks going from {from.name}, {from.state} to {to.name}, {to.state}, including trucks that
        pass {from.name} on the way. Compare and contact transporters directly.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Distance by road"
          value={`~${km.toLocaleString("en-IN")} km`}
          icon={<Route />}
        />
        <StatCard label="Usual time" value={days} icon={<Clock />} />
        <StatCard
          label="Trucks and routes now"
          value={results.total}
          icon={<Truck />}
          tone="success"
          hint="Sample data in this preview"
        />
        <StatCard
          label="Full truck from"
          value={lowest ? formatINR(lowest.min) : "Ask"}
          icon={<IndianRupee />}
          tone="accent"
          hint="Estimate, 14 ft truck"
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <section aria-labelledby="live">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <h2 id="live" className="text-xl font-bold text-ink">
                Trucks available on this route
              </h2>
              <ButtonLink href={searchHref} variant="ghost">
                See all {results.total} <ArrowRight />
              </ButtonLink>
            </div>
            <div className="space-y-4">
              {items.map((item) => (
                <TruckCard key={item.id} item={item} query={query} />
              ))}
            </div>
            <ButtonLink href={searchHref} variant="secondary" full className="mt-4">
              See all trucks from {from.name} to {to.name}
            </ButtonLink>
          </section>

          <Card>
            <CardHeader
              title={`${from.name} to ${to.name} truck prices`}
              description="Estimated full-truck prices. The transporter gives the final price."
            />
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Estimated price by truck size</caption>
                <thead>
                  <tr className="border-b border-line text-left text-ink-muted">
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Truck
                    </th>
                    <th scope="col" className="px-5 py-3 font-semibold">
                      Carries up to
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      Estimated price
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {prices.map((p) => (
                    <tr key={p.vehicle.code}>
                      <th scope="row" className="px-5 py-3 text-left font-medium text-ink">
                        {p.vehicle.short}
                      </th>
                      <td className="px-5 py-3 text-ink-soft">
                        {p.vehicle.capacityKg / 1000} tonnes
                      </td>
                      <td className="tabular px-5 py-3 text-right font-semibold text-ink">
                        {formatINR(p.min)} – {formatINR(p.max)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <section aria-labelledby="faq">
            <h2 id="faq" className="mb-4 text-xl font-bold text-ink">
              Questions people ask
            </h2>
            <Faq items={faqs} />
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <Package className="size-8 text-brand-600" aria-hidden />
            <p className="mt-3 font-semibold text-ink">Post your load for free</p>
            <p className="mt-1 text-sm text-ink-muted">
              Transporters on this route send you prices.
            </p>
            <ButtonLink href={`/loads/new?from=${from.name}&to=${to.name}`} full className="mt-4">
              Post a load {from.name} → {to.name}
            </ButtonLink>
          </Card>
          <Card className="p-5">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <MapPinned className="size-5 text-brand-600" aria-hidden /> More routes
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {relatedLanes(from, to).map(([a, b]) => (
                <li key={`${a}-${b}`}>
                  <Link href={laneHref(a, b)} className="text-brand-700 hover:underline">
                    {a} to {b} truck
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-line pt-4 text-sm">
              <Link href={cityHref(from.name)} className="block text-brand-700 hover:underline">
                Transporters in {from.name}
              </Link>
              <Link href={cityHref(to.name)} className="mt-2 block text-brand-700 hover:underline">
                Transporters in {to.name}
              </Link>
            </div>
          </Card>
          <SafetyTip />
        </aside>
      </div>
    </Container>
  );
}
