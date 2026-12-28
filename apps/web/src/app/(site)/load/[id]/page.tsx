import { formatDate, formatINR, formatWeight } from "@tx/utils";
import { Building2, Lock, Send } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportButton } from "@/components/listing/report-button";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Container, Notice } from "@tx/ui/misc";
import { LOAD_BOARD, kmBetween } from "@/lib/carrier-data";
import { findVehicle } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

const findLoad = (id: string) => LOAD_BOARD.find((l) => l.id === id);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const load = findLoad((await params).id);
  return {
    title: load ? `Load ${load.from} to ${load.to}, ${formatWeight(load.weightKg)}` : "Load",
  };
}

/** Public load page. The customer's name stays hidden until the transporter logs in. */
export default async function PublicLoadPage({ params }: Props) {
  const load = findLoad((await params).id);
  if (!load) notFound();
  const truck = findVehicle(load.typeCode)?.short ?? "Any truck";
  const km = kmBetween(load.from, load.to);
  const similar = LOAD_BOARD.filter((l) => l.id !== load.id && l.from === load.from).slice(0, 3);
  const facts: Array<[string, string]> = [
    ["Goods", load.goods],
    ["Weight", formatWeight(load.weightKg)],
    ["Truck needed", load.body === "Any" ? truck : `${truck}, ${load.body.toLowerCase()}`],
    ["Pickup date", formatDate(load.date)],
    ["Distance", km ? `about ${km.toLocaleString("en-IN")} km` : "-"],
    ["Posted", load.posted],
  ];

  return (
    <Container className="py-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <div>
            <Badge tone="success">Open for quotes</Badge>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Load: {load.from} → {load.to}
            </h1>
            <p className="mt-1 text-ink-muted">
              {load.id} ·{" "}
              {load.quotes === 0
                ? "No quotes yet. Be the first."
                : `${load.quotes} ${load.quotes === 1 ? "transporter has" : "transporters have"} quoted`}
            </p>
          </div>
          <Card className="p-5 sm:p-6">
            <RouteLine stops={[load.from, load.to]} size="lg" />
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink-muted">Posted by</h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-slate-100 text-ink-muted">
                <Building2 className="size-5" aria-hidden />
              </span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <Lock className="size-4 text-ink-muted" aria-hidden /> Business in {load.from}
                </p>
                <p className="text-sm text-ink-muted">
                  Phone verified. Log in to see the name and contact.
                </p>
              </div>
            </div>
          </Card>
          {similar.length ? (
            <Card className="p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-ink">More loads from {load.from}</h2>
              <ul className="mt-3 divide-y divide-line">
                {similar.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                    <Link
                      href={`/load/${l.id}`}
                      className="font-medium text-brand-700 hover:underline"
                    >
                      {l.from} → {l.to}
                    </Link>
                    <span className="text-sm text-ink-muted">
                      {formatWeight(l.weightKg)} · {formatDate(l.date, { withYear: false })}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <p className="tabular text-2xl font-bold text-ink">
              {load.budget ? formatINR(load.budget) : "Open"}
            </p>
            <p className="text-sm text-ink-muted">
              {load.budget ? "Customer's budget" : "Customer wants your price"}
            </p>
            <ButtonLink href="/login" size="lg" full className="mt-5">
              <Send /> Log in to send a quote
            </ButtonLink>
            <p className="mt-3 text-center text-xs text-ink-muted">
              Free for transporters and drivers. No commission.
            </p>
          </Card>
          <Notice tone="warning" title="Stay safe">
            Loads here are free. Never pay anyone “commission” or “token money” to get a load.
          </Notice>
          <ReportButton target="load" className="px-1" />
        </aside>
      </div>
    </Container>
  );
}
