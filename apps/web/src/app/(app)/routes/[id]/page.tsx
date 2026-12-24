import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RoleGate } from "@/components/app/role-gate";
import { RouteEditForm } from "@/components/carrier/route-edit-form";
import { PageHeader } from "@/components/ui/misc";
import { findRegularRoute } from "@/lib/carrier-data";

export const metadata: Metadata = { title: "Edit route" };

type Props = { params: Promise<{ id: string }> };

export default async function RouteEditPage({ params }: Props) {
  const route = findRegularRoute((await params).id);
  if (!route) notFound();
  return (
    <RoleGate allow={["agency"]} title="Edit route">
      <div className="mx-auto max-w-3xl">
        <PageHeader
          back={
            <Link
              href="/routes"
              className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
            >
              <ArrowLeft className="size-4" aria-hidden /> All routes
            </Link>
          }
          title={`${route.from} → ${route.to}`}
          description="Change the cities, days, truck or rate. Changes show in search right away."
        />
        <RouteEditForm initial={route} />
      </div>
    </RoleGate>
  );
}
