import type { Metadata } from "next";
import { UsersList } from "@/components/users-list";

export const metadata: Metadata = { title: "Users & businesses" };

type Props = { searchParams: Promise<{ q?: string; status?: string }> };

export default async function UsersPage({ searchParams }: Props) {
  const { q, status } = await searchParams;
  return (
    <UsersList
      key={`${q ?? ""}|${status ?? ""}`}
      initialQuery={q?.slice(0, 80) ?? ""}
      initialStatus={status ?? "all"}
    />
  );
}
