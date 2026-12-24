import type { Metadata } from "next";
import { PostTruckForm } from "@/components/forms/post-truck-form";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Post a truck" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PostTruckPage({ searchParams }: Props) {
  const { vehicle } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Post an empty truck"
        description="Tell customers where your truck is free and where it is going. It takes about a minute."
      />
      <PostTruckForm vehicleId={typeof vehicle === "string" ? vehicle : undefined} />
    </div>
  );
}
