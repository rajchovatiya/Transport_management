import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { FindLoads } from "@/components/carrier/find-loads";

export const metadata: Metadata = { title: "Find loads" };

export default function FindLoadsPage() {
  return (
    <RoleGate allow={["agency", "driver"]} title="Find loads">
      <FindLoads />
    </RoleGate>
  );
}
