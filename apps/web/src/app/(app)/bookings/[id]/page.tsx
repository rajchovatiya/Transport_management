import { formatDate, formatINR, formatTime, formatVehicleNumber, formatWeight } from "@tx/utils";
import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  Download,
  FileText,
  Phone,
  Share2,
  Truck,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RouteLine } from "@/components/listing/bits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, Notice, PageHeader } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { SAMPLE_BOOKING } from "@/lib/mock";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Booking ${(await params).id}` };
}

export default async function BookingPage({ params }: Props) {
  const { id } = await params;
  if (id !== SAMPLE_BOOKING.number) notFound();
  const b = SAMPLE_BOOKING;
  const balance = b.agreedAmount - b.advancePaid;
  const doneCount = b.steps.filter((s) => s.state === "done").length;

  return (
    <>
      <PageHeader
        back={
          <Link
            href="/dashboard"
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden /> Dashboard
          </Link>
        }
        title={`${b.from} → ${b.to}`}
        description={`Booking ${b.number} · Pickup ${formatDate(b.pickupDate)}`}
        action={
          <Badge tone="brand" className="px-3 py-1.5 text-sm">
            <Truck aria-hidden /> {b.statusLabel}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Trip progress"
              description={`${doneCount} of ${b.steps.length} steps done`}
              action={
                <Button variant="outline" size="sm" disabled title="Live sharing arrives in M5">
                  <Share2 /> Share
                </Button>
              }
            />
            <ol className="px-5 py-5">
              {b.steps.map((s, i) => {
                const last = i === b.steps.length - 1;
                return (
                  <li key={s.label} className="relative flex gap-4 pb-6 last:pb-0">
                    {!last ? (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5",
                          s.state === "done" ? "bg-brand-500" : "bg-slate-200",
                        )}
                      />
                    ) : null}
                    <span
                      className={cn(
                        "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full",
                        s.state === "done" && "bg-brand-600 text-white",
                        s.state === "current" && "bg-white text-brand-700 ring-4 ring-brand-200",
                        s.state === "todo" && "border-2 border-slate-200 bg-white text-ink-muted",
                      )}
                    >
                      {s.state === "done" ? (
                        <CircleCheck className="size-5" aria-hidden />
                      ) : s.state === "current" ? (
                        <Truck className="size-4" aria-hidden />
                      ) : (
                        <span className="text-xs font-bold">{i + 1}</span>
                      )}
                    </span>
                    <div className="min-w-0 pt-1">
                      <p
                        className={cn(
                          "font-semibold",
                          s.state === "todo" ? "text-ink-muted" : "text-ink",
                          s.state === "current" && "text-brand-700",
                        )}
                      >
                        {s.label}
                        <span className="sr-only">
                          {s.state === "done"
                            ? " (done)"
                            : s.state === "current"
                              ? " (now)"
                              : " (not yet)"}
                        </span>
                      </p>
                      {s.at ? (
                        <p className="text-sm text-ink-muted">
                          {formatDate(s.at, { withYear: false })}, {formatTime(s.at)}
                        </p>
                      ) : null}
                      {s.note ? <p className="mt-0.5 text-sm text-ink-soft">{s.note}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Card>

          <Card>
            <CardHeader title="Trip details" />
            <div className="grid gap-5 px-5 py-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <RouteLine stops={[b.from, b.to]} size="lg" />
              </div>
              <div>
                <p className="text-sm text-ink-muted">Pickup address</p>
                <p className="font-medium text-ink">{b.pickupAddress}</p>
              </div>
              <div>
                <p className="text-sm text-ink-muted">Drop address</p>
                <p className="font-medium text-ink">{b.dropAddress}</p>
              </div>
              <div>
                <p className="text-sm text-ink-muted">Goods</p>
                <p className="font-medium text-ink">
                  {b.goods} · {formatWeight(b.weightKg)} · {b.packages} packages
                </p>
                <p className="text-sm text-ink-soft">{b.description}</p>
              </div>
              <div>
                <p className="text-sm text-ink-muted">Truck</p>
                <p className="font-medium text-ink">
                  {formatVehicleNumber(b.vehicleNumber)} · {b.vehicle}
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Documents" description="Papers for this trip" />
            <ul className="divide-y divide-line">
              {[
                { name: "Lorry receipt (LR)", detail: b.lrNumber, ready: true },
                {
                  name: "E-way bill",
                  detail: `${b.ewayBill} · valid till ${formatDate(b.ewayValidTill)}`,
                  ready: true,
                },
                {
                  name: "Proof of delivery",
                  detail: "Driver uploads after delivery",
                  ready: false,
                },
              ].map((doc) => (
                <li key={doc.name} className="flex items-center gap-3 px-5 py-4">
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl",
                      doc.ready ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-ink-muted",
                    )}
                  >
                    <FileText className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{doc.name}</p>
                    <p className="truncate text-sm text-ink-muted">{doc.detail}</p>
                  </div>
                  {doc.ready ? (
                    <Button variant="ghost" size="sm" disabled title="Downloads arrive in M5">
                      <Download /> View
                    </Button>
                  ) : (
                    <Badge tone="neutral">Pending</Badge>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <p className="text-sm font-semibold text-ink-muted">Payment record</p>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Agreed price</dt>
                <dd className="tabular font-semibold text-ink">{formatINR(b.agreedAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-soft">Advance paid</dt>
                <dd className="tabular font-semibold text-success">− {formatINR(b.advancePaid)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-semibold text-ink">Balance at delivery</dt>
                <dd className="tabular text-lg font-bold text-ink">{formatINR(balance)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-ink-muted">
              {b.paymentBasis}. Payments are made directly to the transporter. We only keep this
              record for you.
            </p>
          </Card>

          <Card className="p-5">
            <p className="text-sm font-semibold text-ink-muted">People on this trip</p>
            <ul className="mt-3 space-y-4">
              <li className="flex items-center gap-3">
                <Avatar name={b.carrier.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/t/${b.carrier.slug}`}
                    className="font-semibold text-ink hover:underline"
                  >
                    {b.carrier.name}
                  </Link>
                  <p className="text-sm text-ink-muted">Transporter</p>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-8 items-center justify-center rounded-full bg-slate-100 text-ink-soft">
                  <UserRound className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{b.driver}</p>
                  <p className="text-sm text-ink-muted">Driver · {b.driverPhoneMasked}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Call ${b.driver}`}
                  disabled
                  title="Calling arrives in M5"
                >
                  <Phone />
                </Button>
              </li>
              <li className="flex items-center gap-3">
                <Avatar name={b.customer} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{b.customer}</p>
                  <p className="text-sm text-ink-muted">Customer</p>
                </div>
              </li>
            </ul>
          </Card>

          <Notice tone="warning" icon={<CircleAlert />} title="Problem with this trip?">
            If the truck is late, goods are damaged or someone asks for extra money, tell us.
            Reporting arrives in M6.
          </Notice>
        </aside>
      </div>
    </>
  );
}
