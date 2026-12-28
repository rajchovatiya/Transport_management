import type { Metadata } from "next";
import { AlertsManager } from "@/components/account/alerts-manager";
import { findCity } from "@/lib/data";

export const metadata: Metadata = { title: "Alerts" };

type Props = { searchParams: Promise<{ from?: string; to?: string }> };

export default async function AlertsPage({ searchParams }: Props) {
  const { from, to } = await searchParams;
  return <AlertsManager from={findCity(from)?.name ?? ""} to={findCity(to)?.name ?? ""} />;
}
