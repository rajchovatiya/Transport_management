import type { Metadata } from "next";
import { ReportsQueue } from "@/components/reports-queue";

export const metadata: Metadata = { title: "Reports" };

type Props = { searchParams: Promise<{ id?: string }> };

export default async function ReportsPage({ searchParams }: Props) {
  const { id } = await searchParams;
  return <ReportsQueue key={id ?? ""} initialId={id} />;
}
