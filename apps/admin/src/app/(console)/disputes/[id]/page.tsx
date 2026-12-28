import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DisputeDetail } from "@/components/disputes-admin";
import { findDispute } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Dispute ${(await params).id}` };
}

export default async function DisputePage({ params }: Props) {
  const dispute = findDispute((await params).id);
  if (!dispute) notFound();
  return <DisputeDetail initial={dispute} />;
}
