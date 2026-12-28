import type { Metadata } from "next";
import { ReferInvite } from "@/components/account/refer-invite";

export const metadata: Metadata = { title: "Invite friends" };

export default function ReferPage() {
  return <ReferInvite />;
}
