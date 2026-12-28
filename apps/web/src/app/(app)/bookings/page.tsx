import type { Metadata } from "next";
import { BookingsList } from "@/components/booking/bookings-list";

export const metadata: Metadata = { title: "Bookings" };

type Props = { searchParams: Promise<{ added?: string }> };

export default async function BookingsPage({ searchParams }: Props) {
  const { added } = await searchParams;
  return <BookingsList added={added?.slice(0, 60)} />;
}
