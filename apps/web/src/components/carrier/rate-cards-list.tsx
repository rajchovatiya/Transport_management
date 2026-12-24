import { formatDate } from "@tx/utils";
import { ChevronRight, IndianRupee, Plus } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Notice, PageHeader } from "@/components/ui/misc";
import { RATE_CARDS } from "@/lib/carrier-data";

export function RateCardsList() {
  return (
    <>
      <PageHeader
        title="Rate cards"
        description="Your price list for each route and truck. Use it to reply faster, and to show your rates in search."
        action={
          <ButtonLink href="/rates/new" size="lg">
            <Plus /> New rate card
          </ButtonLink>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        {RATE_CARDS.map((card) => {
          const routes = new Set(card.rows.map((r) => `${r.from}-${r.to}`)).size;
          return (
            <Link key={card.id} href={`/rates/${card.id}`} className="group">
              <Card className="h-full p-5 transition-colors group-hover:border-brand-300">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <IndianRupee className="size-5" aria-hidden />
                  </span>
                  {card.showInSearch ? (
                    <Badge tone="success">Shown in search</Badge>
                  ) : (
                    <Badge tone="neutral">Only for you</Badge>
                  )}
                </div>
                <p className="mt-4 text-lg font-semibold text-ink">{card.name}</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {card.rows.length} prices · {routes} routes · Valid till{" "}
                  {formatDate(card.validTill)}
                </p>
                <p className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-ink-muted">Updated {card.updated}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-700">
                    Open{" "}
                    <ChevronRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </p>
              </Card>
            </Link>
          );
        })}
      </div>
      <Notice tone="info" className="mt-6" title="How customers see your rates">
        Rates from cards marked &quot;Shown in search&quot; appear on your routes as
        &quot;Agency&apos;s rate · not final&quot;. You still send the final price in a quote.
      </Notice>
    </>
  );
}
