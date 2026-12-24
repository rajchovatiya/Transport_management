import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { TeamManager } from "@/components/carrier/team-manager";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <RoleGate allow={["agency"]} title="Team">
      <TeamManager />
    </RoleGate>
  );
}
