import type { Metadata } from "next";
import { RoleGate } from "@/components/app/role-gate";
import { PostsList } from "@/components/carrier/posts-list";

export const metadata: Metadata = { title: "Truck posts" };

export default function PostsPage() {
  return (
    <RoleGate allow={["agency", "driver"]} title="Truck posts">
      <PostsList />
    </RoleGate>
  );
}
