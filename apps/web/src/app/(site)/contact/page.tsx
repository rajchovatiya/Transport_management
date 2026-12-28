import { CircleHelp, Clock, Scale, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/public/contact-form";
import { Card } from "@tx/ui/card";
import { Container, Notice } from "@tx/ui/misc";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Write to the Transport Exchange support team about your account, a booking, fraud or anything else.",
  alternates: { canonical: "/contact" },
};

const LINKS = [
  { icon: CircleHelp, title: "Help centre", text: "Most answers are here already.", href: "/help" },
  {
    icon: ShieldAlert,
    title: "Safety guide",
    text: "Fraud, fake loads and advance money.",
    href: "/legal/safety",
  },
  {
    icon: Scale,
    title: "Grievance officer",
    text: "For formal complaints under Indian law.",
    href: "/legal/grievance",
  },
];

/** S-16: contact and support. */
export default function ContactPage() {
  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Contact us</h1>
      <p className="mt-2 mb-8 max-w-2xl text-lg text-ink-muted">
        Tell us what happened and how we can reach you. A real person reads every message.
      </p>
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <ContactForm />
        <aside className="space-y-4">
          <Card className="p-5">
            <p className="flex items-center gap-2 font-semibold text-ink">
              <Clock className="size-5 text-brand-600" aria-hidden /> Support hours (planned)
            </p>
            <p className="mt-2 text-ink-soft">Monday to Saturday, 9 am to 7 pm</p>
            <p className="mt-1 text-sm text-ink-muted">Fraud reports will be checked every day.</p>
          </Card>
          <Notice tone="info" title="Email and WhatsApp support">
            The support email and WhatsApp number will be added here when the brand name and domain
            are final.
          </Notice>
          <ul className="space-y-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="flex items-start gap-3 rounded-card border border-line bg-white p-4 shadow-card hover:border-brand-300"
                >
                  <l.icon className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />
                  <span>
                    <span className="block font-semibold text-ink">{l.title}</span>
                    <span className="text-sm text-ink-muted">{l.text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="px-1 text-sm text-ink-muted">
            In an emergency on the road, call 112. For online fraud, call the cyber helpline 1930.
          </p>
        </aside>
      </div>
    </Container>
  );
}
