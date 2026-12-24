import { CalendarDays, CircleCheck, MapPin, Repeat, Star, Timer, Truck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContactActions } from "@/components/listing/contact-actions";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, Container, Rating, StatCard } from "@/components/ui/misc";
import { CITIES, findCarrier } from "@/lib/data";
import { istDateString } from "@tx/utils";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const carrier = findCarrier((await params).slug);
  return { title: carrier ? `${carrier.name}, ${carrier.city}` : "Transporter" };
}

const SCHEDULES = ["Daily", "Every Mon & Thu", "Every Tue, Fri", "Daily", "Every Sat"];

const REVIEWS = [
  {
    name: "Patel Ceramics",
    rating: 5,
    when: "2 weeks ago",
    tags: ["On time", "Good truck"],
    text: "Truck came on time and the driver was careful with the tiles.",
  },
  {
    name: "Krishna Agro",
    rating: 4,
    when: "1 month ago",
    tags: ["Fair price"],
    text: "Good service. Reached one day late due to traffic at the check post, but they kept us informed.",
  },
  {
    name: "Om Engineering",
    rating: 5,
    when: "2 months ago",
    tags: ["Polite", "Helpful"],
    text: "Third time booking with them. Always reliable.",
  },
];

export default async function CarrierProfilePage({ params }: Props) {
  const carrier = findCarrier((await params).slug);
  if (!carrier) notFound();

  const destinations = CITIES.filter((c) => c.hub && c.name !== carrier.city).slice(
    0,
    Math.max(3, Math.min(5, carrier.regularRoutes)),
  );
  const today = istDateString(0);

  return (
    <Container className="py-8">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <Avatar name={carrier.name} size="lg" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {carrier.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Badge tone="brand">
                  {carrier.kind === "agency" ? "Transport agency" : "Owner-driver"}
                </Badge>
                <Badge tone="success">
                  <CircleCheck aria-hidden /> Phone verified
                </Badge>
                <Badge tone="neutral" title="Document checks arrive in Phase 1.5">
                  Documents: check coming soon
                </Badge>
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4 text-ink-muted" aria-hidden /> {carrier.city}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4 text-ink-muted" aria-hidden /> In business since{" "}
                  {carrier.since}
                </span>
                <Rating value={carrier.rating} count={carrier.reviews} />
              </p>
            </div>
          </div>
          <ContactActions
            className="md:w-80"
            layout="stack"
            carrierName={carrier.name}
            replyMinutes={carrier.replyMinutes}
            trip={{
              from: carrier.city,
              to: destinations[0]?.name ?? "Delhi",
              date: today,
              weightKg: 5000,
            }}
          />
        </div>
      </Card>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Trucks" value={carrier.trucks} icon={<Truck />} />
        <StatCard label="Regular routes" value={carrier.regularRoutes} icon={<Repeat />} />
        <StatCard
          label="Trips completed"
          value={carrier.completedTrips}
          icon={<CircleCheck />}
          tone="success"
        />
        <StatCard
          label="Reply time"
          value={`~${carrier.replyMinutes} min`}
          hint={`Replies to ${carrier.replyRatePct}% of enquiries`}
          icon={<Timer />}
          tone="accent"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="About" />
            <p className="px-5 py-4 leading-relaxed text-ink-soft">{carrier.about}</p>
          </Card>

          <Card>
            <CardHeader
              title="Regular routes"
              description="Routes this transporter runs every week"
            />
            <ul className="divide-y divide-line">
              {destinations.map((d, i) => (
                <li
                  key={d.name}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <RouteLine stops={[carrier.city, d.name]} />
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft">
                    <Repeat className="size-4 text-brand-600" aria-hidden />{" "}
                    {SCHEDULES[i % SCHEDULES.length]}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <Card className="self-start">
          <CardHeader
            title="Reviews"
            description={`${carrier.reviews} reviews from real bookings`}
          />
          <ul className="divide-y divide-line">
            {REVIEWS.map((r) => (
              <li key={r.name} className="px-5 py-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-ink">{r.name}</p>
                  <span className="flex items-center gap-0.5" aria-label={`${r.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={
                          i < r.rating ? "size-4 fill-accent text-accent" : "size-4 text-slate-300"
                        }
                        aria-hidden
                      />
                    ))}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">{r.when}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {r.tags.map((t) => (
                    <Badge key={t} tone="neutral">
                      {t}
                    </Badge>
                  ))}
                </div>
                <p className="mt-2 text-sm text-ink-soft">{r.text}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </Container>
  );
}
