import type { Metadata } from "next";
import { PostTruckForm } from "@/components/forms/post-truck-form";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Post a truck" };

export default function PostTruckPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Post an empty truck"
        description="Tell customers where your truck is free and where it is going. It takes about a minute."
      />
      <PostTruckForm />
    </div>
  );
}
