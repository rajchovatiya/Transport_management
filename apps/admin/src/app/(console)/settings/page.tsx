import type { Metadata } from "next";
import { SettingsAdmin } from "@/components/settings-admin";

export const metadata: Metadata = { title: "Settings & switches" };

export default function Page() {
  return <SettingsAdmin />;
}
