import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { ReportsView } from "@/components/carrier/reports-view";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <RoleGate allow={["agency"]} title="Reports">
      <ReportsView />
    </RoleGate>
  );
}
