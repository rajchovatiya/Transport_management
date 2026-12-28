import { BadgeIndianRupee, House, Navigation, ShieldAlert, Star, Timer } from "lucide-react";
import type { Metadata } from "next";
import { Faq } from "@/components/public/faq";
import { CtaBand, FeatureGrid, LandingHero, StepsRow } from "@/components/public/landing";
import { Badge } from "@tx/ui/badge";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Container } from "@tx/ui/misc";

export const metadata: Metadata = {
  title: "For truck drivers: find a load for your way home",
  description:
    "Driver with your own truck? Tell us where you are and where you want to go. See loads on your way, talk to the customer directly and get paid directly. Free, no commission.",
  alternates: { canonical: "/for-drivers" },
};

const FEATURES = [
  {
    icon: House,
    title: "Loads on your way home",
    text: "Set your home city once. We show loads that start near you and go your way.",
  },
  {
    icon: Navigation,
    title: "A little detour is fine",
    text: "Say how many km extra you can go. Loads just off your route also show up.",
  },
  {
    icon: BadgeIndianRupee,
    title: "No agent, no commission",
    text: "Talk to the customer directly. Agree the price. Get paid directly.",
  },
  {
    icon: Timer,
    title: "Post your truck in a minute",
    text: "Where you are now, where you want to go, and from when. That is all.",
  },
  {
    icon: Star,
    title: "Build your name",
    text: "Every good trip brings a review. More reviews bring more customers.",
  },
  {
    icon: ShieldAlert,
    title: "Safety first",
    text: "Report anyone who asks you for money to get a load. We block them.",
  },
];

const FAQS = [
  {
    q: "Do I need to pay anything?",
    a: "No. Posting your truck and finding loads is free. Never pay anyone “commission” or “token money” to get a load here.",
  },
  {
    q: "I work with an agency. Can I still join?",
    a: "Yes. If your agency adds you as their driver, you see your trips in the app. If you have your own truck and work alone, register as an independent driver.",
  },
  {
    q: "Is there a mobile app?",
    a: "An Android app is planned next. Today the website works on any phone browser, with big buttons for use on the road.",
  },
  {
    q: "How does the customer pay me?",
    a: "Directly, as you agree: often part at loading and the rest at delivery. We only keep a record of the agreed price and advance.",
  },
  {
    q: "What documents do I need?",
    a: "To start, only your mobile number and truck number. Later you can add your driving licence and RC to get a verified badge.",
  },
];

/** S-03: landing page for independent truck drivers. */
export default function ForDriversPage() {
  return (
    <>
      <LandingHero
        badge="Free for truck drivers"
        title="Don’t drive back empty."
        text="Have your own truck? Tell us where you are and where you want to go. We show loads on your way, so every trip earns."
        points={[
          "Loads on your way home",
          "Talk to the customer directly",
          "No commission, no agent",
          "Works on any phone",
        ]}
        actions={
          <>
            <ButtonLink href="/login" size="lg" variant="white">
              Register free with mobile
            </ButtonLink>
            <ButtonLink
              href="/search"
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10"
            >
              See how search works
            </ButtonLink>
          </>
        }
        aside={
          <Card className="p-5 shadow-raised sm:p-7">
            <p className="text-sm font-semibold text-ink-muted">
              Ravi is in Delhi. Home is Rajkot.
            </p>
            <p className="mt-1 text-lg font-bold text-ink">Loads on his way home</p>
            <ul className="mt-4 space-y-2">
              {[
                ["Delhi → Rajkot", "Electronics · 7.5 t", "On the way"],
                ["Gurugram → Ahmedabad", "Auto parts · 6 t", "+40 km"],
                ["Jaipur → Rajkot", "Marble · 9 t", "On the way"],
              ].map(([route, goods, tag]) => (
                <li
                  key={route}
                  className="flex items-center justify-between gap-3 rounded-xl bg-canvas px-3 py-2.5"
                >
                  <span>
                    <span className="block font-semibold text-ink">{route}</span>
                    <span className="text-sm text-ink-muted">{goods}</span>
                  </span>
                  <Badge tone={tag === "On the way" ? "success" : "accent"}>{tag}</Badge>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-muted">Example with sample loads.</p>
          </Card>
        }
      />
      <FeatureGrid title="Made for drivers with their own truck" items={FEATURES} />
      <StepsRow
        title="How it works"
        steps={[
          ["Register with your mobile", "Add your name, truck number and home city."],
          ["Post your truck", "Where you are now and where you want to go next."],
          ["Pick a load", "See loads on your way. Call or send a quote to the customer."],
          ["Drive and get paid", "Update the trip with big buttons. Get paid directly."],
        ]}
      />
      <section className="py-14 sm:py-16">
        <Container className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Questions from drivers
            </h2>
            <p className="mt-3 text-lg text-ink-muted">More answers in the help centre.</p>
            <ButtonLink href="/help" variant="secondary" className="mt-5">
              Open help centre
            </ButtonLink>
          </div>
          <Faq items={FAQS} />
        </Container>
      </section>
      <CtaBand
        title="Your next load could be on your way"
        text="Register in two minutes and post your truck."
        actions={
          <>
            <ButtonLink href="/login" size="lg">
              Register free
            </ButtonLink>
            <ButtonLink href="/for-transporters" size="lg" variant="outline">
              I run a transport agency
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
