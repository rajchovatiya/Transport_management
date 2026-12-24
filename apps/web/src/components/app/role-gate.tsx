"use client";

import { Building2, Truck } from "lucide-react";
import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Role } from "@/lib/types";
import { ROLE_LABEL, useRole } from "./role-context";

/**
 * Preview-only guard: shows a friendly note when the current preview role can't use a page,
 * with a one-tap switch. In M1+ the server decides access (CASL) and this becomes a real check.
 */
export function RoleGate({
  allow,
  title,
  children,
}: {
  allow: Role[];
  title: string;
  children: ReactNode;
}) {
  const { role, setRole } = useRole();
  if (allow.includes(role)) return <>{children}</>;

  const target = allow[0] ?? "agency";
  return (
    <Card className="mx-auto max-w-lg p-8 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        {target === "driver" ? <Truck className="size-7" /> : <Building2 className="size-7" />}
      </span>
      <h1 className="mt-4 text-xl font-bold text-ink">{title}</h1>
      <p className="mt-2 text-ink-muted">
        This page is for {allow.map((r) => ROLE_LABEL[r].toLowerCase()).join(" and ")} accounts. You
        are previewing as {ROLE_LABEL[role].toLowerCase()}.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button onClick={() => setRole(target)}>
          Preview as {ROLE_LABEL[target].toLowerCase()}
        </Button>
        <ButtonLink href="/dashboard" variant="outline">
          Back to dashboard
        </ButtonLink>
      </div>
    </Card>
  );
}
