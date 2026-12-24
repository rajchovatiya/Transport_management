import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { RoleGate } from "@/components/app/role-gate";
import { VehicleForm } from "@/components/carrier/vehicle-form";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Add a truck" };

export default function NewVehiclePage() {
  return (
    <RoleGate allow={["agency"]} title="Add a truck">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          back={
            <Link
              href="/fleet"
              className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden /> All trucks
            </Link>
          }
          title="Add a truck"
          description="Add your own trucks and attached trucks. You can post them as empty trucks later."
        />
        <VehicleForm initial={null} />
      </div>
    </RoleGate>
  );
}
