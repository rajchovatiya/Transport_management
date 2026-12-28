import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export type FaqItem = { q: string; a: string };

/** Questions that open on tap. Uses <details>, so it works without JavaScript. */
export function Faq({ items, className }: { items: FaqItem[]; className?: string }) {
  return (
    <div
      className={cn(
        "divide-y divide-line rounded-card border border-line bg-white shadow-card",
        className,
      )}
    >
      {items.map((item) => (
        <details key={item.q} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown
              className="size-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180"
              aria-hidden
            />
          </summary>
          <p className="mt-2 leading-relaxed text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
