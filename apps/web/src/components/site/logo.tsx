import { Truck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label="Transport Exchange home"
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-xl",
          inverted ? "bg-white text-brand-700" : "bg-brand-600 text-white",
        )}
      >
        <Truck className="size-5" aria-hidden />
      </span>
      <span
        className={cn(
          "text-lg leading-none font-bold tracking-tight",
          inverted ? "text-white" : "text-ink",
        )}
      >
        Transport<span className={inverted ? "text-brand-200" : "text-brand-600"}>Exchange</span>
      </span>
    </Link>
  );
}
