import type { Metadata } from "next";
import { PrivacySettings } from "@/components/account/privacy-settings";

export const metadata: Metadata = { title: "Privacy & security" };

export default function PrivacySettingsPage() {
  return <PrivacySettings />;
}
