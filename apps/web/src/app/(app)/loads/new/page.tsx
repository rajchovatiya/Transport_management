import type { Metadata } from "next";
import { PostLoadForm } from "@/components/forms/post-load-form";
import { PageHeader } from "@/components/ui/misc";
import { findCity } from "@/lib/data";

export const metadata: Metadata = { title: "Post a load" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PostLoadPage({ searchParams }: Props) {
  const params = await searchParams;
  const city = (key: string) => {
    const raw = params[key];
    return findCity(Array.isArray(raw) ? raw[0] : raw)?.name ?? "";
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Post your load"
        description="Tell us what you want to send. Transporters on your route will send you prices."
      />
      <PostLoadForm initialFrom={city("from")} initialTo={city("to")} />
    </div>
  );
}
