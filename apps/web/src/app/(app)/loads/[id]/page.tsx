import { formatDate, formatINR, formatWeight } from "@tx/utils";
import { ArrowLeft, Eye } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuoteList } from "@/components/forms/quote-list";
import { RouteLine, SafetyTip } from "@/components/listing/bits";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { SAMPLE_LOAD } from "@/lib/mock";

export const metadata: Metadata = { title: "My load" };

type Props = { params: Promise<{ id: string }> };

export default async function LoadPage({ params }: Props) {
  const { id } = await params;
  if (id !== SAMPLE_LOAD.id) notFound();
  const load = SAMPLE_LOAD;

  const facts: Array<[string, string]> = [
    ["Goods", load.goods],
    ["Weight", formatWeight(load.weightKg)],
    ["Truck", `${load.vehicle}, ${load.body.toLowerCase()}`],
    ["Pickup date", formatDate(load.pickupDate)],
    ["Budget", formatINR(load.budget)],
    ["Posted", load.postedAgo],
  ];

  return (
    <>
      <PageHeader
        back={
          <Link
            href="/dashboard"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden /> Dashboard
          </Link>
        }
        title={`${load.from} → ${load.to}`}
        description={`Load ${load.id}. Compare the quotes and accept the one you like.`}
        action={<Badge tone="success">Open for quotes</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <RouteLine stops={[load.from, load.to]} size="lg" />
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <span className="text-ink-muted">Pickup:</span> {load.pickupAddress}
              </p>
              <p>
                <span className="text-ink-muted">Drop:</span> {load.dropAddress}
              </p>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex items-center gap-1.5 text-sm text-ink-muted">
              <Eye className="size-4" aria-hidden /> {load.views} transporters saw your load
            </p>
          </Card>
          <SafetyTip />
        </aside>

        <div>
          <QuoteList quotes={load.quotes} />
        </div>
      </div>
    </>
  );
}
