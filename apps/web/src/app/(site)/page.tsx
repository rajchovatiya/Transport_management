import {
  ArrowRight,
  Building2,
  CircleCheck,
  MessageCircle,
  Package,
  PhoneCall,
  Repeat,
  Search,
  ShieldAlert,
  Truck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { SearchForm } from "@/components/search/search-form";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/misc";
import { POPULAR_ROUTES } from "@/lib/data";

const CHOICES = [
  {
    icon: Package,
    title: "I want to send goods",
    text: "Find trucks on your route, see prices and talk to transporters directly.",
    cta: "Find a truck",
    href: "/search",
  },
  {
    icon: Building2,
    title: "I run a transport agency",
    text: "Add your trucks and regular routes once. Get enquiries from all over India.",
    cta: "Publish my routes",
    href: "/routes/new",
  },
  {
    icon: Truck,
    title: "I drive my own truck",
    text: "Truck empty after delivery? Post it in one minute and find a return load.",
    cta: "Post my truck",
    href: "/trucks/new",
  },
];

const STEPS = [
  {
    icon: Search,
    title: "Search your route",
    text: "Enter pickup city, destination, date and weight.",
  },
  {
    icon: Truck,
    title: "Compare trucks",
    text: "See trucks, ratings and estimated prices in one place.",
  },
  {
    icon: PhoneCall,
    title: "Talk and book",
    text: "Call, WhatsApp or send an enquiry. Get the final price as a quote.",
  },
];

const SAFETY = [
  "Never pay any advance before the truck reaches your pickup point.",
  "Never share an OTP with anyone, even if they say they are from Transport Exchange.",
  "Check the vehicle number on the truck matches the booking.",
];

export default function HomePage() {
  return (
    <>
      {/* ── Hero with search ── */}
      <section className="relative overflow-hidden bg-brand-700">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_10%_-10%,rgb(255_255_255/0.14),transparent),radial-gradient(40rem_30rem_at_100%_100%,rgb(20_33_71/0.6),transparent)]"
        />
        <Container className="relative grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div className="text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-brand-50 ring-1 ring-white/20">
              <CircleCheck className="size-4" aria-hidden /> Free for customers, agencies and
              drivers
            </span>
            <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              Find a truck for your goods, anywhere in India.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-brand-100">
              Tell us from where to where. We show trucks going that way, with prices. Then call or
              message the transporter directly.
            </p>
            <ul className="mt-7 grid gap-3 text-[15px] text-brand-50 sm:grid-cols-2">
              {[
                "Trucks across India",
                "Direct contact, no middleman",
                "Also shows trucks passing your city",
                "Ratings from real bookings",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CircleCheck className="size-5 shrink-0 text-brand-200" aria-hidden /> {t}
                </li>
              ))}
            </ul>
          </div>

          <Card className="p-5 shadow-raised sm:p-7">
            <h2 className="text-xl font-bold text-ink">Find a truck</h2>
            <p className="mt-1 mb-5 text-sm text-ink-muted">Full truck load · Results in seconds</p>
            <SearchForm />
          </Card>
        </Container>
      </section>

      {/* ── Three doors ── */}
      <section className="py-14 sm:py-16">
        <Container>
          <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            What do you want to do?
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {CHOICES.map((c) => (
              <Card key={c.title} className="flex flex-col p-6">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <c.icon className="size-7" aria-hidden />
                </span>
                <h3 className="mt-4 text-xl font-semibold text-ink">{c.title}</h3>
                <p className="mt-2 flex-1 text-ink-muted">{c.text}</p>
                <ButtonLink href={c.href} variant="secondary" className="mt-5 self-start">
                  {c.cta} <ArrowRight />
                </ButtonLink>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* ── How it works ── */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-line bg-white py-14 sm:py-16"
      >
        <Container>
          <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            How it works
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="text-center">
                <span className="relative mx-auto flex size-16 items-center justify-center rounded-full bg-brand-600 text-white">
                  <s.icon className="size-7" aria-hidden />
                  <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-accent text-sm font-bold text-ink ring-4 ring-white">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-4 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mx-auto mt-1 max-w-xs text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* ── Smart matching explainer ── */}
      <section className="py-14 sm:py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="text-sm font-semibold tracking-wide text-brand-700 uppercase">
              Smart route matching
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              No direct truck? We also find trucks going your way.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">
              A truck going from Rajkot to Delhi can also take your goods to Dehradun, if the
              transporter agrees to drive a little extra. We show these trucks too, so you have more
              choice and better prices.
            </p>
            <ul className="mt-6 space-y-3 text-ink-soft">
              <li className="flex gap-3">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                Trucks that start near you and pass through your city
              </li>
              <li className="flex gap-3">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                Trucks that can go a few extra kilometres to your destination
              </li>
              <li className="flex gap-3">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
                Regular weekly routes run by transport agencies
              </li>
            </ul>
          </div>

          <Card className="p-6 sm:p-8" aria-label="Example of smart matching">
            <p className="text-sm font-semibold text-ink-muted">Your goods</p>
            <p className="mt-1 text-lg font-semibold text-ink">Rajkot → Dehradun</p>
            <div className="mt-6 space-y-2">
              <div className="flex items-center justify-between text-sm font-semibold text-ink">
                <span>Rajkot</span>
                <span>Delhi</span>
                <span className="text-amber-700">Dehradun</span>
              </div>
              <div className="flex items-center" aria-hidden>
                <span className="size-3 rounded-full bg-brand-600" />
                <span className="h-1.5 flex-[4] bg-brand-600" />
                <span className="size-3 rounded-full bg-brand-600" />
                <span className="h-1.5 flex-1 border-t-[6px] border-dotted border-accent" />
                <span className="size-3 rounded-full bg-accent" />
              </div>
              <div className="flex justify-between text-xs text-ink-muted">
                <span>Truck&apos;s own trip: about 1,100 km</span>
                <span className="font-semibold text-amber-700">+250 km extra</span>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-success-soft p-4 text-sm text-green-900">
              <CircleCheck className="size-6 shrink-0 text-success" aria-hidden />
              The transporter allows up to 300 km extra, so this truck is shown in your results.
            </div>
          </Card>
        </Container>
      </section>

      {/* ── Popular routes ── */}
      <section className="py-4">
        <Container>
          <h2 className="text-xl font-bold text-ink">Popular routes</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {POPULAR_ROUTES.map(([from, to]) => (
              <Link
                key={`${from}-${to}`}
                href={`/search?from=${from}&to=${to}`}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-[15px] font-medium text-ink-soft shadow-sm hover:border-brand-300 hover:text-brand-700"
              >
                {from} <ArrowRight className="size-4 text-ink-muted" aria-hidden /> {to}
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* ── For transporters ── */}
      <section className="py-14 sm:py-16">
        <Container>
          <div className="grid gap-8 overflow-hidden rounded-3xl bg-brand-50 p-6 ring-1 ring-brand-100 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Have trucks? Get loads from all over India.
              </h2>
              <p className="mt-3 text-lg text-ink-muted">
                For transport agencies and drivers with their own truck. Free to use.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/trucks/new" size="lg">
                  <Truck /> Post your truck
                </ButtonLink>
                <ButtonLink href="/routes/new" size="lg" variant="outline">
                  <Repeat /> Publish regular routes
                </ButtonLink>
              </div>
            </div>
            <ul className="grid gap-3">
              {[
                { icon: Truck, text: "Post an empty truck in one minute" },
                { icon: Repeat, text: "Publish all your regular routes at once" },
                { icon: MessageCircle, text: "Get enquiries on WhatsApp and in your inbox" },
                { icon: UserRound, text: "Build your reputation with ratings" },
              ].map((b) => (
                <li
                  key={b.text}
                  className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                    <b.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-medium text-ink">{b.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* ── Safety ── */}
      <section id="safety" className="scroll-mt-20">
        <Container>
          <div className="rounded-3xl border border-amber-200 bg-warning-soft p-6 sm:p-10">
            <div className="flex items-center gap-3">
              <ShieldAlert className="size-8 text-warning" aria-hidden />
              <h2 className="text-2xl font-bold tracking-tight text-amber-950">Stay safe</h2>
            </div>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {SAFETY.map((tip) => (
                <li
                  key={tip}
                  className="rounded-2xl bg-white/70 p-4 text-[15px] font-medium text-amber-950"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
    </>
  );
}
