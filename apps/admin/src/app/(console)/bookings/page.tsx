import type { Metadata } from "next";
import { BookingsAdmin } from "@/components/bookings-admin";

export const metadata: Metadata = { title: "Bookings" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function BookingsPage({ searchParams }: Props) {
  const { q } = await searchParams;
  return <BookingsAdmin key={q ?? ""} initialQuery={q?.slice(0, 80) ?? ""} />;
}
