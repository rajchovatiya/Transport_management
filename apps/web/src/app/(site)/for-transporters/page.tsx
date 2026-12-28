import {
  ChartColumn,
  ClipboardList,
  IndianRupee,
  LayoutDashboard,
  Megaphone,
  Repeat,
  Route,
  Smartphone,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import { Faq } from "@/components/public/faq";
import { CtaBand, FeatureGrid, LandingHero, StepsRow } from "@/components/public/landing";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@tx/ui/badge";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { Container } from "@tx/ui/misc";

export const metadata: Metadata = {
  title: "For transport agencies: get loads for your trucks",
  description:
    "Post empty trucks in a minute, publish regular routes once and get enquiries from customers across India. Bookings, LR and team tools included. Free.",
  alternates: { canonical: "/for-transporters" },
};

const FEATURES = [
  {
    icon: Megaphone,
    title: "Post a truck in one minute",
    text: "Where it is, where it can go, and when. Customers on that route see it at once.",
  },
  {
    icon: Repeat,
    title: "Regular routes, published once",
    text: "Add all your weekly routes with stops on the way. They stay live, so you are found every week.",
  },
  {
    icon: Route,
    title: "Found for cities on the way",
    text: "A Rajkot → Delhi truck also shows for Ahmedabad → Jaipur, and for nearby cities if you allow extra km.",
  },
  {
    icon: IndianRupee,
    title: "Rate cards",
    text: "Keep your prices per route and truck. Import and export them from Excel (CSV).",
  },
  {
    icon: ClipboardList,
    title: "Bookings, LR and delivery photo",
    text: "Assign truck and driver, print the lorry receipt, and keep a record of every trip and payment.",
  },
  {
    icon: Users,
    title: "Your team and drivers",
    text: "Add managers and staff with their own login, and keep your drivers and trucks in one place.",
  },
];

const FAQS = [
  {
    q: "Is it really free?",
    a: "Yes. Listing trucks and routes, getting enquiries and using the booking tools are free during launch. We take no commission on your trips.",
  },
  {
    q: "Do customers pay through you?",
    a: "No. You agree the price with the customer and they pay you directly. We keep a record of the agreed price and advance for both of you.",
  },
  {
    q: "Do I need GST registration to join?",
    a: "No, you can start with your mobile number. Later you can add GST and other documents to get a verified badge, which customers trust more.",
  },
  {
    q: "Can my staff use the same account?",
    a: "Yes. Invite your managers and staff by mobile number. Each person gets their own login, and you decide what they can do.",
  },
  {
    q: "I already have rates in Excel. Can I use them?",
    a: "Yes. Save your sheet as CSV and import it into a rate card. You can also download your rate card as CSV.",
  },
  {
    q: "What if a customer is fake or asks for something wrong?",
    a: "Use the Report button on any profile, load or message. Our team checks every report, and accounts with repeated reports are blocked.",
  },
];

/** S-02: landing page for transport agencies. */
export default function ForTransportersPage() {
  return (
    <>
      <LandingHero
        badge="Free for transport agencies"
        title="More loads for your trucks. Less time on the phone."
        text="Post your empty trucks and regular routes once. Customers across India find you, send enquiries and book. Manage trucks, drivers and bookings in one place."
        points={[
          "No commission on trips",
          "Enquiries on WhatsApp and inbox",
          "Shown for cities on your way",
          "Works on any phone",
        ]}
        actions={
          <>
            <ButtonLink href="/login" size="lg" variant="white">
              Register your agency free
            </ButtonLink>
            <ButtonLink
              href="/dashboard"
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10"
            >
              <LayoutDashboard /> See the dashboard
            </ButtonLink>
          </>
        }
        aside={
          <Card className="p-5 shadow-raised sm:p-7">
            <Badge tone="brand">
              <Repeat aria-hidden /> Your regular route
            </Badge>
            <div className="mt-4">
              <RouteLine stops={["Rajkot", "Ahmedabad", "Jaipur", "Delhi"]} size="lg" />
            </div>
            <p className="mt-4 text-sm font-semibold text-ink-muted">
              Customers who will find this truck:
            </p>
            <ul className="mt-2 space-y-2 text-[15px] text-ink">
              {[
                "Rajkot → Delhi (your route)",
                "Ahmedabad → Jaipur (on the way)",
                "Rajkot → Jaipur (part of the route)",
                "Rajkot → Gurugram (+30 km extra)",
              ].map((t) => (
                <li key={t} className="rounded-xl bg-canvas px-3 py-2">
                  {t}
                </li>
              ))}
            </ul>
          </Card>
        }
      />
      <FeatureGrid title="Everything a transport agency needs" items={FEATURES} />
      <StepsRow
        title="How it works"
        steps={[
          ["Register with your mobile", "No password. Add your business name and city."],
          [
            "Add trucks and routes",
            "Add your trucks once. Post the free ones and your weekly routes.",
          ],
          [
            "Get enquiries",
            "Customers call, WhatsApp or send an enquiry. Send your quote in two taps.",
          ],
          [
            "Manage the booking",
            "Assign the truck, print the LR and update the status until delivery.",
          ],
        ]}
      />
      <section className="py-14 sm:py-16">
        <Container className="grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Questions from transporters
            </h2>
            <p className="mt-3 text-lg text-ink-muted">More answers in the help centre.</p>
            <ButtonLink href="/help" variant="secondary" className="mt-5">
              Open help centre
            </ButtonLink>
            <div className="mt-8 flex items-start gap-3 rounded-2xl bg-white p-4 shadow-card">
              <ChartColumn className="mt-0.5 size-6 shrink-0 text-brand-600" aria-hidden />
              <p className="text-ink-soft">
                See which routes bring the most enquiries in your reports, and post more trucks
                there.
              </p>
            </div>
            <div className="mt-3 flex items-start gap-3 rounded-2xl bg-white p-4 shadow-card">
              <Smartphone className="mt-0.5 size-6 shrink-0 text-brand-600" aria-hidden />
              <p className="text-ink-soft">
                The website works on any phone today. An Android app is planned next.
              </p>
            </div>
          </div>
          <Faq items={FAQS} />
        </Container>
      </section>
      <CtaBand
        title="Start getting loads today"
        text="It takes two minutes to register and post your first truck."
        actions={
          <>
            <ButtonLink href="/login" size="lg">
              Register free
            </ButtonLink>
            <ButtonLink href="/for-drivers" size="lg" variant="outline">
              I am a driver with my own truck
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
