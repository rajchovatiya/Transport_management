import { formatDate, formatINR, formatWeight } from "@tx/utils";
import { BellRing, Info, MapPinned, Package, TriangleAlert } from "lucide-react";
import type { Metadata } from "next";
import { SafetyTip } from "@/components/listing/bits";
import { TruckCard } from "@/components/listing/truck-card";
import { SearchForm } from "@/components/search/search-form";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Container, Notice } from "@tx/ui/misc";
import { buildResults, parseSearchQuery } from "@/lib/search";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { query } = parseSearchQuery(await searchParams);
  return { title: `Trucks from ${query.from} to ${query.to}` };
}

export default async function SearchPage({ searchParams }: Props) {
  const { query, unknownCities } = parseSearchQuery(await searchParams);
  const results = buildResults(query);

  return (
    <>
      <section className="border-b border-line bg-white">
        <Container className="py-6">
          <SearchForm initial={query} layout="wide" />
        </Container>
      </section>

      <Container className="py-8">
        {unknownCities.length > 0 ? (
          <Notice
            tone="warning"
            icon={<TriangleAlert />}
            className="mb-6"
            title="City not in the preview list yet"
          >
            We don&apos;t have &quot;{unknownCities.join('", "')}&quot; in this preview. Showing
            sample results for {query.from} → {query.to}. The real site will search every Indian
            city, town and pincode.
          </Notice>
        ) : null}

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {query.from} → {query.to}
            </h1>
            <p className="mt-1 text-ink-muted">
              {formatDate(query.date)} · {formatWeight(query.weightKg)} · Full truck · about{" "}
              {results.tripKm.toLocaleString("en-IN")} km by road
            </p>
          </div>
          <p className="text-sm font-medium text-ink-soft">
            {results.total} trucks and routes found
          </p>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-10">
            {results.groups.map((group) => (
              <section key={group.kind} aria-labelledby={`group-${group.kind}`}>
                <div className="mb-4">
                  <h2 id={`group-${group.kind}`} className="text-lg font-semibold text-ink">
                    {group.title}{" "}
                    <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-sm font-semibold text-ink-soft">
                      {group.items.length}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-sm text-ink-muted">{group.subtitle}</p>
                </div>
                <div className="space-y-4">
                  {group.items.map((item) => (
                    <TruckCard key={item.id} item={item} query={query} />
                  ))}
                </div>
              </section>
            ))}
            {results.total === 0 ? (
              <Card className="p-10 text-center">
                <MapPinned className="mx-auto size-12 text-ink-muted" aria-hidden />
                <p className="mt-3 text-lg font-semibold">
                  Pickup and destination are the same city
                </p>
                <p className="mt-1 text-ink-muted">
                  We help with trips between cities. Please change one of the cities.
                </p>
              </Card>
            ) : null}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5">
              <p className="text-sm font-semibold text-ink-muted">Estimated price for this trip</p>
              <p className="tabular mt-1 text-2xl font-bold text-ink">
                {formatINR(results.estimate.min)} – {formatINR(results.estimate.max)}
              </p>
              <p className="mt-2 flex gap-2 text-sm text-ink-muted">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                This is only an estimate based on distance and truck size. The transporter gives the
                final price in a quote.
              </p>
            </Card>
            <Card className="p-5">
              <Package className="size-8 text-brand-600" aria-hidden />
              <p className="mt-3 font-semibold text-ink">Didn&apos;t find the right truck?</p>
              <p className="mt-1 text-sm text-ink-muted">
                Post your load. Transporters on this route will send you prices.
              </p>
              <ButtonLink
                href={`/loads/new?from=${query.from}&to=${query.to}`}
                variant="secondary"
                full
                className="mt-4"
              >
                Post my load
              </ButtonLink>
              <ButtonLink
                href={`/alerts?from=${query.from}&to=${query.to}`}
                variant="ghost"
                full
                className="mt-2"
              >
                <BellRing /> Get alerts for this route
              </ButtonLink>
            </Card>
            <SafetyTip />
          </aside>
        </div>
      </Container>
    </>
  );
}
