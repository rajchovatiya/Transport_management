import type { Metadata } from "next";
import { ModerationQueue } from "@/components/moderation-queue";

export const metadata: Metadata = { title: "Moderation queue" };

export default function ModerationPage() {
  return <ModerationQueue />;
}
