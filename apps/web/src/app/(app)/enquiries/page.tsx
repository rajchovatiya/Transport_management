import type { Metadata } from "next";
import { EnquiryInbox } from "@/components/forms/enquiry-inbox";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Enquiries" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function EnquiriesPage({ searchParams }: Props) {
  const { id } = await searchParams;
  return (
    <>
      <PageHeader
        title="Enquiries"
        description="All your conversations about trucks and loads, in one place."
      />
      <EnquiryInbox initialId={Array.isArray(id) ? id[0] : id} />
    </>
  );
}
