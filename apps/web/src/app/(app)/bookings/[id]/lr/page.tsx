import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LrDocument } from "@/components/booking/lr-document";
import { findBooking } from "@/lib/booking-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Lorry receipt ${(await params).id}` };
}

export default async function LrPage({ params }: Props) {
  const booking = findBooking((await params).id);
  if (!booking) notFound();
  return <LrDocument booking={booking} />;
}
