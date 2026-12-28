import type { Metadata } from "next";
import { Blocklist } from "@/components/blocklist";

export const metadata: Metadata = { title: "Blocklist" };

export default function BlocklistPage() {
  return <Blocklist />;
}
