import type { Metadata } from "next";
import { PlacesAdmin } from "@/components/master-data";

export const metadata: Metadata = { title: "Places" };

export default function Page() {
  return <PlacesAdmin />;
}
