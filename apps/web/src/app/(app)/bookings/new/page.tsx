import type { Metadata } from "next";
import { DirectBookingForm } from "@/components/booking/direct-booking-form";

export const metadata: Metadata = { title: "Add a phone booking" };

export default function NewBookingPage() {
  return <DirectBookingForm />;
}
