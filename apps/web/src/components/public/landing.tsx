import { CircleCheck, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@tx/ui/card";
import { Container } from "@tx/ui/misc";

/** Blue top section used by the "For transporters" and "For drivers" pages. */
export function LandingHero({
  badge,
  title,
  text,
  points,
  actions,
  aside,
}: {
  badge: string;
  title: string;
  text: string;
  points: string[];
  actions: ReactNode;
  aside: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-brand-700">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_10%_-10%,rgb(255_255_255/0.14),transparent),radial-gradient(40rem_30rem_at_100%_100%,rgb(20_33_71/0.6),transparent)]"
      />
      <Container className="relative grid items-center gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
        <div className="text-white">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-brand-50 ring-1 ring-white/20">
            <CircleCheck className="size-4" aria-hidden /> {badge}
          </span>
          <h1 className="mt-5 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-brand-100">{text}</p>
          <ul className="mt-7 grid gap-3 text-[15px] text-brand-50 sm:grid-cols-2">
            {points.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CircleCheck className="size-5 shrink-0 text-brand-200" aria-hidden /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </div>
        {aside}
      </Container>
    </section>
  );
}

export function FeatureGrid({
  title,
  items,
}: {
  title: string;
  items: Array<{ icon: LucideIcon; title: string; text: string }>;
}) {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <Card key={f.title} className="p-6">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <f.icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-lg font-semibold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-ink-muted">{f.text}</p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function StepsRow({ title, steps }: { title: string; steps: Array<[string, string]> }) {
  return (
    <section className="bg-white py-14 sm:py-16">
      <Container>
        <h2 className="text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([t, text], i) => (
            <li key={t} className="flex gap-4 lg:flex-col">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-ink">{t}</p>
                <p className="mt-1 text-ink-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export function CtaBand({
  title,
  text,
  actions,
}: {
  title: string;
  text: string;
  actions: ReactNode;
}) {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <div className="rounded-3xl bg-brand-50 p-6 text-center ring-1 ring-brand-100 sm:p-10">
          <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-ink-muted">{text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>
        </div>
      </Container>
    </section>
  );
}
