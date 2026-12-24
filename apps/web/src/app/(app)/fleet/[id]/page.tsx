import { formatVehicleNumber } from "@tx/utils";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RoleGate } from "@/components/app/role-gate";
import { VehicleForm } from "@/components/carrier/vehicle-form";
import { PageHeader } from "@/components/ui/misc";
import { findFleetVehicle } from "@/lib/carrier-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vehicle = findFleetVehicle((await params).id);
  return { title: vehicle ? formatVehicleNumber(vehicle.number) : "Truck" };
}

export default async function VehiclePage({ params }: Props) {
  const vehicle = findFleetVehicle((await params).id);
  if (!vehicle) notFound();
  const own = vehicle.id === "v-ravi";

  return (
    <RoleGate allow={[own ? "driver" : "agency"]} title="Truck details">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          back={
            own ? undefined : (
              <Link
                href="/fleet"
                className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
              >
                <ArrowLeft className="size-4" aria-hidden /> All trucks
              </Link>
            )
          }
          title={formatVehicleNumber(vehicle.number)}
          description={own ? "Your truck details and status." : "Truck details, driver and status."}
        />
        <VehicleForm initial={vehicle} ownTruck={own} />
      </div>
    </RoleGate>
  );
}
