import type { Metadata } from "next";
import { PricingAdmin } from "@/components/master-data";

export const metadata: Metadata = { title: "Prices & diesel" };

export default function Page() {
  return <PricingAdmin />;
}
