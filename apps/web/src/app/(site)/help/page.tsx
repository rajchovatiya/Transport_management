import type { Metadata } from "next";
import { HelpCentre } from "@/components/public/help-centre";
import { Container } from "@tx/ui/misc";

export const metadata: Metadata = {
  title: "Help centre",
  description:
    "Answers about finding trucks, posting loads, bookings, payments, safety and your account.",
  alternates: { canonical: "/help" },
};

export default function HelpPage() {
  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">How can we help?</h1>
      <p className="mt-2 mb-8 text-lg text-ink-muted">Search or pick a topic.</p>
      <HelpCentre />
    </Container>
  );
}
