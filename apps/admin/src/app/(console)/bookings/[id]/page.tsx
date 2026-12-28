import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingAdminDetail } from "@/components/bookings-admin";
import { findAdminBooking } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Booking ${(await params).id}` };
}

export default async function BookingPage({ params }: Props) {
  const booking = findAdminBooking((await params).id);
  if (!booking) notFound();
  return <BookingAdminDetail booking={booking} />;
}
