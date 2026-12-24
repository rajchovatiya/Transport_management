"use client";

import { useRole } from "@/components/app/role-context";
import { AgencyDashboard } from "./agency-dashboard";
import { CustomerDashboard } from "./customer-dashboard";
import { DriverDashboard } from "./driver-dashboard";

export function DashboardSwitch() {
  const { role } = useRole();
  if (role === "customer") return <CustomerDashboard />;
  if (role === "driver") return <DriverDashboard />;
  return <AgencyDashboard />;
}
