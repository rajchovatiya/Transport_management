import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { DriversList } from "@/components/carrier/drivers-list";

export const metadata: Metadata = { title: "Drivers" };

export default function DriversPage() {
  return (
    <RoleGate allow={["agency"]} title="Drivers">
      <DriversList />
    </RoleGate>
  );
}
