import type { Metadata } from "next";
import { MyLoads } from "@/components/booking/my-loads";

export const metadata: Metadata = { title: "My loads" };

export default function MyLoadsPage() {
  return <MyLoads />;
}
