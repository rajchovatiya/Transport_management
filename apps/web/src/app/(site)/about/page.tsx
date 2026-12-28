import { HandCoins, MapPinned, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import { CtaBand } from "@/components/public/landing";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Container } from "@tx/ui/misc";

export const metadata: Metadata = {
  title: "About us",
  description: "Why we are building a free transport marketplace for India.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  {
    icon: Truck,
    title: "Fewer empty trucks",
    text: "Many trucks return empty after a delivery. Showing loads on their way home saves diesel and earns drivers more.",
  },
  {
    icon: HandCoins,
    title: "Free and direct",
    text: "Customers and transporters talk directly. No middleman taking a cut of the freight.",
  },
  {
    icon: ShieldCheck,
    title: "Trust first",
    text: "Reviews only from real bookings, a report button everywhere, and verified badges coming next.",
  },
  {
    icon: MapPinned,
    title: "All of India",
    text: "From big transport hubs to small towns. Any city to any city.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Container className="py-12">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            Moving goods should be simple.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">
            Finding a truck in India still means many phone calls, brokers and guesswork about
            price. Transport agencies and drivers spend just as long looking for loads. We are
            building one simple place where both sides find each other, compare honestly and deal
            directly.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-ink-soft">
            We are starting with full truck loads, in English, on a website that works on any phone.
            An Android app, Hindi and shared loads come next.
          </p>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {VALUES.map((v) => (
            <Card key={v.title} className="flex gap-4 p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <v.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h2 className="text-lg font-semibold text-ink">{v.title}</h2>
                <p className="mt-1 text-ink-muted">{v.text}</p>
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-8 text-sm text-ink-muted">
          “Transport Exchange” is a working name. The final brand will be announced before launch.
        </p>
      </Container>
      <CtaBand
        title="Join while it is free"
        text="Customers, transport agencies and drivers can all start with just a mobile number."
        actions={
          <>
            <ButtonLink href="/login" size="lg">
              Sign up free
            </ButtonLink>
            <ButtonLink href="/contact" size="lg" variant="outline">
              Talk to us
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
