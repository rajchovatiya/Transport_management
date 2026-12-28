import { formatDate, formatTime } from "@tx/utils";
import { CircleCheck, Hourglass, Truck } from "lucide-react";
import { cn } from "@/lib/cn";
import { BOOKING_STEPS, stepIndex, type BookingRecord } from "@/lib/booking-data";

type State = "done" | "current" | "next" | "todo";

/**
 * Booking progress. Steps up to the status are done; "On the way" shows as ongoing;
 * the step after the status is highlighted as "next" so everyone knows who acts.
 */
export function BookingTimeline({ booking }: { booking: BookingRecord }) {
  const at = stepIndex(booking.status);
  const cancelled = booking.status === "cancelled";
  return (
    <ol className="px-5 py-5">
      {BOOKING_STEPS.map((step, i) => {
        let state: State;
        if (cancelled) state = i === 0 ? "done" : "todo";
        else if (i < at) state = "done";
        else if (i === at) state = step.key === "on-the-way" ? "current" : "done";
        else if (i === at + 1 && booking.status !== "on-the-way") state = "next";
        else state = "todo";
        const event = booking.events[step.key];
        const last = i === BOOKING_STEPS.length - 1;
        return (
          <li key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
            {!last ? (
              <span
                aria-hidden
                className={cn(
                  "absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5",
                  state === "done" ? "bg-brand-500" : "bg-slate-200",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full",
                state === "done" && "bg-brand-600 text-white",
                state === "current" && "bg-white text-brand-700 ring-4 ring-brand-200",
                state === "next" &&
                  "border-2 border-dashed border-brand-400 bg-white text-brand-600",
                state === "todo" && "border-2 border-slate-200 bg-white text-ink-muted",
              )}
            >
              {state === "done" ? (
                <CircleCheck className="size-5" aria-hidden />
              ) : state === "current" ? (
                <Truck className="size-4" aria-hidden />
              ) : state === "next" ? (
                <Hourglass className="size-4" aria-hidden />
              ) : (
                <span className="text-xs font-bold">{i + 1}</span>
              )}
            </span>
            <div className="min-w-0 pt-1">
              <p
                className={cn(
                  "font-semibold",
                  state === "todo" ? "text-ink-muted" : "text-ink",
                  (state === "current" || state === "next") && "text-brand-700",
                )}
              >
                {step.label}
                <span className="sr-only">
                  {state === "done"
                    ? " (done)"
                    : state === "current"
                      ? " (now)"
                      : state === "next"
                        ? " (next)"
                        : " (not yet)"}
                </span>
              </p>
              {event ? (
                <p className="text-sm text-ink-muted">
                  {formatDate(event.at, { withYear: false })}, {formatTime(event.at)}
                </p>
              ) : null}
              {event?.note ? <p className="mt-0.5 text-sm text-ink-soft">{event.note}</p> : null}
              {state === "next" ? <p className="mt-0.5 text-sm text-brand-700">Next step</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
