import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RoleGate } from "@/components/app/role-gate";
import { RateCardEditor } from "@/components/carrier/rate-card-editor";
import { PageHeader } from "@/components/ui/misc";
import { findRateCard } from "@/lib/carrier-data";

export const metadata: Metadata = { title: "Rate card" };

type Props = { params: Promise<{ id: string }> };

export default async function RateCardPage({ params }: Props) {
  const { id } = await params;
  const card = id === "new" ? null : findRateCard(id);
  if (card === undefined) notFound();

  return (
    <RoleGate allow={["agency"]} title="Rate card">
      <div className="mx-auto max-w-5xl">
        <PageHeader
          back={
            <Link
              href="/rates"
              className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden /> All rate cards
            </Link>
          }
          title={card ? card.name : "New rate card"}
          description="Type prices here, or import them from Excel (save as CSV first)."
        />
        <RateCardEditor initial={card} />
      </div>
    </RoleGate>
  );
}
