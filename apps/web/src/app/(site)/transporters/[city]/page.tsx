import { formatDate, formatWeight } from "@tx/utils";
import { Building2, MapPin, Package, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/public/breadcrumbs";
import { Badge } from "@tx/ui/badge";
import { ButtonLink } from "@tx/ui/button";
import { Card, CardHeader } from "@tx/ui/card";
import { Avatar, Container, Rating } from "@tx/ui/misc";
import { LOAD_BOARD } from "@/lib/carrier-data";
import { CITIES } from "@/lib/data";
import { carriersIn, cityFromSlug, cityHref, laneHref, laneKm, nearbyCities } from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdString } from "@/lib/site";
import type { Carrier } from "@/lib/types";

type Props = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const city = cityFromSlug((await params).city);
  if (!city) return { title: "Transporters" };
  return {
    title: `Transporters in ${city.name}, ${city.state}`,
    description: `Transport agencies and truck owners in ${city.name}. See their trucks, regular routes and reviews, and contact them for free.`,
    alternates: { canonical: cityHref(city.name) },
  };
}

function CarrierRow({ carrier, note }: { carrier: Carrier; note?: string }) {
  return (
    <li className="flex flex-wrap items-center gap-4 px-5 py-4">
      <Avatar name={carrier.name} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/t/${carrier.slug}`}
          className="font-semibold text-ink hover:text-brand-700 hover:underline"
        >
          {carrier.name}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted">
          <Badge tone="brand">
            {carrier.kind === "agency" ? "Transport agency" : "Owner-driver"}
          </Badge>
          <Rating value={carrier.rating} count={carrier.reviews} />
          <span>
            {carrier.trucks} {carrier.trucks === 1 ? "truck" : "trucks"} · Since {carrier.since}
          </span>
          {note ? <span>{note}</span> : null}
        </div>
      </div>
      <ButtonLink href={`/t/${carrier.slug}`} variant="outline" size="sm">
        View profile
      </ButtonLink>
    </li>
  );
}

/** S-05: SEO city page. */
export default async function CityPage({ params }: Props) {
  const city = cityFromSlug((await params).city);
  if (!city) notFound();
  const local = carriersIn(city);
  const nearby = nearbyCities(city, 250);
  const nearbyCarriers = nearby
    .flatMap((n) => carriersIn(n.city).map((c) => ({ carrier: c, km: n.km })))
    .slice(0, 4);
  const lanes = CITIES.filter((c) => c.hub && c.name !== city.name)
    .slice(0, 10)
    .map((c) => ({ to: c.name, km: laneKm(city, c) }));
  const loads = LOAD_BOARD.filter((l) => l.from === city.name).slice(0, 5);
  const crumbs: Array<[string, string]> = [
    ["Home", "/"],
    [`Transporters in ${city.name}`, cityHref(city.name)],
  ];

  return (
    <Container className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(crumbs)) }}
      />
      <Breadcrumbs items={crumbs} />
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-4xl">
        Transporters in {city.name}
      </h1>
      <p className="mt-2 max-w-2xl text-lg text-ink-soft">
        Transport agencies and truck owners based in {city.name}, {city.state}. See their trucks,
        routes and reviews from real bookings.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <Card>
            <CardHeader
              title={`Based in ${city.name}`}
              description={`${local.length} listed in this preview`}
            />
            {local.length ? (
              <ul className="divide-y divide-line">
                {local.map((c) => (
                  <CarrierRow key={c.slug} carrier={c} />
                ))}
              </ul>
            ) : (
              <div className="px-5 py-8 text-center">
                <Building2 className="mx-auto size-10 text-ink-muted" aria-hidden />
                <p className="mt-3 font-semibold text-ink">
                  No transporters listed in {city.name} yet
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  You can still find trucks passing through {city.name} on the search page.
                </p>
              </div>
            )}
          </Card>

          {nearbyCarriers.length ? (
            <Card>
              <CardHeader
                title="Nearby transporters"
                description={`Within about 250 km of ${city.name}`}
              />
              <ul className="divide-y divide-line">
                {nearbyCarriers.map(({ carrier, km }) => (
                  <CarrierRow
                    key={carrier.slug}
                    carrier={carrier}
                    note={`· ${carrier.city}, ~${km} km away`}
                  />
                ))}
              </ul>
            </Card>
          ) : null}

          <Card>
            <CardHeader title={`Popular routes from ${city.name}`} />
            <ul className="grid gap-px bg-line sm:grid-cols-2">
              {lanes.map((l) => (
                <li key={l.to} className="bg-white">
                  <Link
                    href={laneHref(city.name, l.to)}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-brand-50/50"
                  >
                    <span className="font-medium text-brand-700">
                      {city.name} to {l.to} truck
                    </span>
                    <span className="text-sm text-ink-muted">
                      ~{l.km.toLocaleString("en-IN")} km
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          {loads.length ? (
            <Card>
              <CardHeader
                title={`Loads from ${city.name}`}
                description="For transporters and drivers looking for a load"
              />
              <ul className="divide-y divide-line">
                {loads.map((l) => (
                  <li
                    key={l.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3"
                  >
                    <Link
                      href={`/load/${l.id}`}
                      className="font-medium text-brand-700 hover:underline"
                    >
                      {l.from} → {l.to}
                    </Link>
                    <span className="text-sm text-ink-muted">
                      {l.goods} · {formatWeight(l.weightKg)} ·{" "}
                      {formatDate(l.date, { withYear: false })}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <Package className="size-8 text-brand-600" aria-hidden />
            <p className="mt-3 font-semibold text-ink">Need a truck from {city.name}?</p>
            <p className="mt-1 text-sm text-ink-muted">
              Search trucks or post your load. It is free.
            </p>
            <div className="mt-4 grid gap-2">
              <ButtonLink href={`/search?from=${city.name}`}>Find trucks</ButtonLink>
              <ButtonLink href={`/loads/new?from=${city.name}`} variant="outline">
                Post a load
              </ButtonLink>
            </div>
          </Card>
          <Card className="p-5">
            <Truck className="size-8 text-brand-600" aria-hidden />
            <p className="mt-3 font-semibold text-ink">Transporter in {city.name}?</p>
            <p className="mt-1 text-sm text-ink-muted">
              List your trucks and routes for free and get calls from customers.
            </p>
            <ButtonLink href="/for-transporters" variant="secondary" full className="mt-4">
              List your business
            </ButtonLink>
          </Card>
          {nearby.length ? (
            <Card className="p-5">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <MapPin className="size-5 text-brand-600" aria-hidden /> Nearby cities
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {nearby.slice(0, 6).map((n) => (
                  <li key={n.city.name}>
                    <Link href={cityHref(n.city.name)} className="text-brand-700 hover:underline">
                      Transporters in {n.city.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </aside>
      </div>
    </Container>
  );
}
