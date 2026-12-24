import { Star } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>{children}</div>;
}

/** Initials in a coloured circle: "Bharat Roadlines" → "BR". */
export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const initials = name
    .replace(/[^A-Za-z ]/g, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800",
        size === "sm" && "size-8 text-xs",
        size === "md" && "size-11 text-sm",
        size === "lg" && "size-16 text-xl",
        className,
      )}
    >
      {initials || "?"}
    </span>
  );
}

export function Rating({
  value,
  count,
  className,
}: {
  value: number;
  count?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm", className)}>
      <Star className="size-4 fill-accent text-accent" aria-hidden />
      <span className="font-semibold text-ink">{value.toFixed(1)}</span>
      {count !== undefined ? <span className="text-ink-muted">({count} reviews)</span> : null}
    </span>
  );
}

export function StatCard({
  label,
  value,
  icon,
  hint,
  tone = "brand",
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  hint?: ReactNode;
  tone?: "brand" | "success" | "warning" | "accent";
}) {
  const toneClass = {
    brand: "bg-brand-50 text-brand-700",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    accent: "bg-accent-soft text-amber-700",
  }[tone];
  return (
    <div className="rounded-card border border-line bg-white p-4 shadow-card">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-xl [&_svg]:size-5",
            toneClass,
          )}
        >
          {icon}
        </span>
        <span className="text-sm font-medium text-ink-muted">{label}</span>
      </div>
      <div className="tabular mt-3 text-2xl font-bold text-ink">{value}</div>
      {hint ? <div className="mt-1 text-sm text-ink-muted">{hint}</div> : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
  back,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <div className="mb-6">
      {back}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {description ? <p className="mt-1.5 max-w-2xl text-ink-muted">{description}</p> : null}
        </div>
        {action}
      </div>
    </div>
  );
}

/** "Step 2 of 3" progress for multi-step forms. */
export function Steps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2" aria-label="Progress">
      {steps.map((label, i) => {
        const state = i < current ? "done" : i === current ? "current" : "todo";
        return (
          <li key={label} className="flex min-w-0 flex-1 flex-col gap-2">
            <span
              className={cn(
                "h-1.5 rounded-full",
                state === "todo" ? "bg-slate-200" : "bg-brand-600",
              )}
            />
            <span
              className={cn(
                "truncate text-xs font-semibold sm:text-sm",
                state === "current"
                  ? "text-brand-700"
                  : state === "done"
                    ? "text-ink-soft"
                    : "text-ink-muted",
              )}
              aria-current={state === "current" ? "step" : undefined}
            >
              {i + 1}. {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function Notice({
  tone = "info",
  icon,
  title,
  children,
  className,
}: {
  tone?: "info" | "warning" | "danger" | "success";
  icon?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const toneClass = {
    info: "border-brand-100 bg-brand-50 text-brand-900",
    warning: "border-amber-200 bg-warning-soft text-amber-900",
    danger: "border-red-200 bg-danger-soft text-red-900",
    success: "border-green-200 bg-success-soft text-green-900",
  }[tone];
  return (
    <div className={cn("flex gap-3 rounded-2xl border p-4 text-sm", toneClass, className)}>
      {icon ? <span className="mt-0.5 shrink-0 [&_svg]:size-5">{icon}</span> : null}
      <div>
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div className={cn(title && "mt-0.5", "opacity-90")}>{children}</div> : null}
      </div>
    </div>
  );
}
