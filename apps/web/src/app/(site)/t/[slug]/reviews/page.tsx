import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewsList } from "@/components/listing/reviews-list";
import { Container } from "@tx/ui/misc";
import { findCarrier } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const carrier = findCarrier((await params).slug);
  return { title: carrier ? `Reviews of ${carrier.name}` : "Reviews" };
}

export default async function ReviewsPage({ params }: Props) {
  const carrier = findCarrier((await params).slug);
  if (!carrier) notFound();
  return (
    <Container className="py-8">
      <Link
        href={`/t/${carrier.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden /> {carrier.name}
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Reviews of {carrier.name}
      </h1>
      <ReviewsList carrierName={carrier.name} rating={carrier.rating} count={carrier.reviews} />
    </Container>
  );
}
