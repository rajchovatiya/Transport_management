import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostDetail } from "@/components/carrier/post-detail";
import { findTruckPost } from "@/lib/carrier-data";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findTruckPost((await params).id);
  return { title: post ? `${post.from} → ${post.to} truck post` : "Truck post" };
}

export default async function PostPage({ params }: Props) {
  const post = findTruckPost((await params).id);
  if (!post) notFound();
  return <PostDetail initial={post} />;
}
