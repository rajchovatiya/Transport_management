import type { Metadata } from "next";
import { DisputesList } from "@/components/disputes-admin";

export const metadata: Metadata = { title: "Disputes" };

export default function DisputesPage() {
  return <DisputesList />;
}
