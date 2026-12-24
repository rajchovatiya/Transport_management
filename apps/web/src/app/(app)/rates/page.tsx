import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { RateCardsList } from "@/components/carrier/rate-cards-list";

export const metadata: Metadata = { title: "Rate cards" };

export default function RatesPage() {
  return (
    <RoleGate allow={["agency"]} title="Rate cards">
      <RateCardsList />
    </RoleGate>
  );
}
