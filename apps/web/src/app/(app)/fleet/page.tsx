import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { FleetList } from "@/components/carrier/fleet-list";

export const metadata: Metadata = { title: "Trucks" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function FleetPage({ searchParams }: Props) {
  const { added, removed } = await searchParams;
  return (
    <RoleGate allow={["agency"]} title="Trucks">
      <FleetList
        added={typeof added === "string" ? added : undefined}
        removed={typeof removed === "string" ? removed : undefined}
      />
    </RoleGate>
  );
}
