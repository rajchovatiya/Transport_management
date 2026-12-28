import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OrgDetail } from "@/components/org-detail";
import { findOrg } from "@/lib/data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findOrg((await params).id)?.name ?? "Business" };
}

export default async function OrgPage({ params }: Props) {
  const org = findOrg((await params).id);
  if (!org) notFound();
  return <OrgDetail initial={org} />;
}
