import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { Enquiry } from "@/lib/mock";

const STATUS_TONE: Record<Enquiry["status"], BadgeTone> = {
  New: "brand",
  Replied: "neutral",
  "Quote sent": "accent",
  Booked: "success",
};

export function EnquiryStatusBadge({ status }: { status: Enquiry["status"] }) {
  return <Badge tone={STATUS_TONE[status]}>{status}</Badge>;
}

/** A big, obvious shortcut card: icon + title + one line. */
export function QuickAction({
  href,
  icon,
  title,
  text,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-card border border-line bg-white p-4 shadow-card transition-colors hover:border-brand-300 hover:bg-brand-50/40"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white [&_svg]:size-5">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block truncate text-sm text-ink-muted">{text}</span>
      </span>
      <ChevronRight
        className="size-5 text-ink-muted transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
