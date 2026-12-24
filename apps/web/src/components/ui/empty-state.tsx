import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Shown when a list has nothing in it. Always says what to do next. */
export function EmptyState({
  icon,
  title,
  text,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  text?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 [&_svg]:size-7">
        {icon}
      </span>
      <p className="mt-4 text-lg font-semibold text-ink">{title}</p>
      {text ? <p className="mt-1 max-w-sm text-ink-muted">{text}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
