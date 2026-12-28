"use client";

import { formatDate } from "@tx/utils";
import { AlertTriangle, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Input, Select } from "@tx/ui/field";
import { PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { EmptyState } from "@tx/ui/empty-state";
import { ORGS, type OrgStatus, type OrgType } from "@/lib/data";
import { DataTable, ORG_TYPE_LABEL, OrgStatusBadge, Require } from "./bits";

/** A-04 / A-05: everyone on the platform. Search by name, phone ending, GSTIN or city. */
export function UsersList({
  initialQuery = "",
  initialStatus = "all",
}: {
  initialQuery?: string;
  initialStatus?: string;
}) {
  return (
    <Require perm="orgs:read">
      <Body initialQuery={initialQuery} initialStatus={initialStatus} />
    </Require>
  );
}

function Body({ initialQuery, initialStatus }: { initialQuery: string; initialStatus: string }) {
  const [q, setQ] = useState(initialQuery);
  const [type, setType] = useState<"all" | OrgType>("all");
  const [status, setStatus] = useState<"all" | OrgStatus>(
    initialStatus === "suspended" || initialStatus === "banned" || initialStatus === "active"
      ? initialStatus
      : "all",
  );
  const words = q.toLowerCase().replace(/\s+/g, " ").trim();
  const digits = q.replace(/\D/g, "");
  const shown = ORGS.filter((o) => {
    if (type !== "all" && o.type !== type) return false;
    if (status !== "all" && o.status !== status) return false;
    if (!words) return true;
    const hay = `${o.name} ${o.owner} ${o.city} ${o.gstin ?? ""} ${o.id}`.toLowerCase();
    return (
      hay.includes(words) ||
      (digits.length >= 3 && o.phoneSample.replace(/\D/g, "").endsWith(digits))
    );
  });
  const count = (t: "all" | OrgType) => ORGS.filter((o) => t === "all" || o.type === t).length;

  return (
    <>
      <PageHeader
        title="Users & businesses"
        description="Customers, transport agencies and drivers. Open one to see everything about it."
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-64 flex-1">
          <label htmlFor="org-search" className="sr-only">
            Search users
          </label>
          <Input
            id="org-search"
            type="search"
            icon={<Search />}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, city, GSTIN or last digits of phone"
          />
        </div>
        <div className="w-44">
          <label htmlFor="org-status" className="sr-only">
            Status
          </label>
          <Select
            id="org-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            <option value="all">Any status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="banned">Banned</option>
          </Select>
        </div>
      </div>
      <Segmented
        label="Account type"
        value={type}
        onChange={setType}
        className="mb-4"
        options={[
          { value: "all", label: "All", count: count("all") },
          { value: "agency", label: "Agencies", count: count("agency") },
          { value: "driver", label: "Drivers", count: count("driver") },
          { value: "customer", label: "Customers", count: count("customer") },
        ]}
      />
      {shown.length ? (
        <DataTable
          caption="Users and businesses"
          head={[
            { label: "Name" },
            { label: "Type" },
            { label: "City" },
            { label: "Phone" },
            { label: "Joined" },
            { label: "Reports", align: "right" },
            { label: "Status" },
          ]}
        >
          {shown.map((o) => (
            <tr key={o.id} className="hover:bg-slate-50">
              <th scope="row" className="px-4 py-3 text-left">
                <Link
                  href={`/orgs/${o.id}`}
                  className="font-semibold text-brand-700 hover:underline"
                >
                  {o.name}
                </Link>
                {o.signals.length ? (
                  <span className="mt-0.5 flex items-center gap-1 text-xs font-medium text-warning">
                    <AlertTriangle className="size-3.5" aria-hidden /> {o.signals.length} warning{" "}
                    {o.signals.length === 1 ? "sign" : "signs"}
                  </span>
                ) : null}
              </th>
              <td className="px-4 py-3 text-ink-soft">{ORG_TYPE_LABEL[o.type]}</td>
              <td className="px-4 py-3 text-ink-soft">{o.city}</td>
              <td className="tabular px-4 py-3 text-ink-soft">{o.phoneMasked}</td>
              <td className="px-4 py-3 text-ink-soft">{formatDate(o.joined)}</td>
              <td className="tabular px-4 py-3 text-right text-ink-soft">{o.reportsAgainst}</td>
              <td className="px-4 py-3">
                <OrgStatusBadge status={o.status} />
              </td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <EmptyState
          icon={<Search />}
          title="No one matches"
          text="Try a shorter name, or clear the filters."
        />
      )}
    </>
  );
}
