import type { Metadata } from "next";
import { GoodsAdmin } from "@/components/master-data";

export const metadata: Metadata = { title: "Goods" };

export default function Page() {
  return <GoodsAdmin />;
}
