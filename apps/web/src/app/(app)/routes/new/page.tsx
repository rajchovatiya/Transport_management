import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { RoutePublisher } from "@/components/forms/route-publisher";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Add regular routes" };

export default function RoutesPage() {
  return (
    <RoleGate allow={["agency"]} title="Add regular routes">
      <div className="mx-auto max-w-4xl">
        <PageHeader
          title="Add your regular routes"
          description="Routes you run every week. Add them all at once and customers will find you on each one."
        />
        <RoutePublisher />
      </div>
    </RoleGate>
  );
}
