"use client";

import { formatDate, formatINR, formatVehicleNumber, formatWeight } from "@tx/utils";
import { ArrowLeft, FileText, Printer } from "lucide-react";
import Link from "next/link";
import { RoleGate } from "@/components/app/role-gate";
import { Button } from "@tx/ui/button";
import { EmptyState } from "@tx/ui/empty-state";
import { rolesForBooking, type BookingRecord } from "@/lib/booking-data";

function Box({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`border border-slate-400 p-3 ${className}`}>
      <p className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">{label}</p>
      <div className="mt-1 text-sm text-slate-900">{children}</div>
    </div>
  );
}

/** S-62: lorry receipt, printable on A4 (browser print → paper or PDF). */
export function LrDocument({ booking: b }: { booking: BookingRecord }) {
  const loadedAt = b.events.loaded?.at ?? b.pickupDate;
  return (
    <RoleGate allow={rolesForBooking(b)} title={`Lorry receipt for ${b.number}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/bookings/${b.number}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back to booking
        </Link>
        {b.lrNumber ? (
          <Button onClick={() => window.print()}>
            <Printer /> Print or save as PDF
          </Button>
        ) : null}
      </div>

      {!b.lrNumber ? (
        <EmptyState
          icon={<FileText />}
          title="No lorry receipt yet"
          text="The LR is created when the goods are loaded on the truck."
        />
      ) : (
        <article
          className="mx-auto max-w-3xl bg-white p-6 text-slate-900 shadow-card print:max-w-none print:p-0 print:shadow-none"
          aria-label="Lorry receipt"
        >
          <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div>
              <h1 className="text-2xl font-bold">{b.carrier.name}</h1>
              <p className="text-sm text-slate-700">
                {b.carrier.kind === "agency" ? "Transport agency" : "Truck owner"} ·{" "}
                {b.carrier.city}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold tracking-wide">LORRY RECEIPT</p>
              <p className="text-sm">
                LR No. <span className="font-semibold">{b.lrNumber}</span>
              </p>
              <p className="text-sm">Date: {formatDate(loadedAt)}</p>
            </div>
          </header>

          <div className="mt-4 grid grid-cols-2 gap-0 [&>*]:-mt-px [&>*]:-ml-px">
            <Box label="Consignor (sender)">
              <p className="font-semibold">{b.customer}</p>
              <p>{b.pickupAddress}</p>
            </Box>
            <Box label="Consignee (receiver)">
              <p>{b.dropAddress}</p>
            </Box>
            <Box label="From">{b.from}</Box>
            <Box label="To">{b.to}</Box>
            <Box label="Truck number">
              {b.vehicleNumber ? formatVehicleNumber(b.vehicleNumber) : "-"}
            </Box>
            <Box label="Driver">{b.driverName ?? "-"}</Box>
          </div>

          <table className="mt-4 w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-400 px-3 py-2 text-left">Packages</th>
                <th className="border border-slate-400 px-3 py-2 text-left">
                  Description of goods
                </th>
                <th className="border border-slate-400 px-3 py-2 text-right">Weight</th>
                <th className="border border-slate-400 px-3 py-2 text-right">Freight</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="tabular border border-slate-400 px-3 py-3">{b.packages}</td>
                <td className="border border-slate-400 px-3 py-3">
                  {b.description}
                  <span className="block text-xs text-slate-600">{b.goods}</span>
                </td>
                <td className="tabular border border-slate-400 px-3 py-3 text-right">
                  {formatWeight(b.weightKg)}
                </td>
                <td className="tabular border border-slate-400 px-3 py-3 text-right">
                  {formatINR(b.agreedAmount)}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mt-4 grid grid-cols-2 gap-0 [&>*]:-mt-px [&>*]:-ml-px">
            <Box label="Advance paid">{formatINR(b.advancePaid)}</Box>
            <Box label="Balance to pay">{formatINR(b.agreedAmount - b.advancePaid)}</Box>
            <Box label="E-way bill">{b.ewayBill ?? "Not added"}</Box>
            <Box label="Booking">{b.number}</Box>
          </div>

          <p className="mt-4 text-xs text-slate-600">
            Goods are carried at owner&apos;s risk unless insured. Check the goods before signing.
            This receipt was made on Transport Exchange; the platform is not a party to the
            transport contract.
          </p>

          <div className="mt-12 grid grid-cols-3 gap-6 text-center text-sm">
            <p className="border-t border-slate-500 pt-2">Consignor&apos;s signature</p>
            <p className="border-t border-slate-500 pt-2">Driver&apos;s signature</p>
            <p className="border-t border-slate-500 pt-2">Receiver&apos;s signature &amp; stamp</p>
          </div>
        </article>
      )}
    </RoleGate>
  );
}
