import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingDetail } from "@/components/booking/booking-detail";
import { findBooking } from "@/lib/booking-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Booking ${(await params).id}` };
}

export default async function BookingPage({ params }: Props) {
  const booking = findBooking((await params).id);
  if (!booking) notFound();
  return <BookingDetail initial={booking} />;
}
