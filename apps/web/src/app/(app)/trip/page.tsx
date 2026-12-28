import type { Metadata } from "next";
import { DriverTrip } from "@/components/booking/driver-trip";

export const metadata: Metadata = { title: "Current trip" };

export default function TripPage() {
  return <DriverTrip />;
}
