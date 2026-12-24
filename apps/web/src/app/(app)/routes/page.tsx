import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { RoutesList } from "@/components/carrier/routes-list";

export const metadata: Metadata = { title: "Regular routes" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function RoutesPage({ searchParams }: Props) {
  const { deleted } = await searchParams;
  return (
    <RoleGate allow={["agency"]} title="Regular routes">
      <RoutesList deletedId={typeof deleted === "string" ? deleted : undefined} />
    </RoleGate>
  );
}
