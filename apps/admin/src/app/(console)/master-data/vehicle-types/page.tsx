import type { Metadata } from "next";
import { VehicleTypesAdmin } from "@/components/master-data";

export const metadata: Metadata = { title: "Truck types" };

export default function Page() {
  return <VehicleTypesAdmin />;
}
