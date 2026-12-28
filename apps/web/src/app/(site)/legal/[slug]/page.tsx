import { FileWarning } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Notice } from "@tx/ui/misc";
import { cn } from "@/lib/cn";
import { LEGAL_DOCS, findLegalDoc } from "@/lib/legal";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = findLegalDoc((await params).slug);
  return doc
    ? {
        title: doc.title,
        description: doc.summary,
        alternates: { canonical: `/legal/${doc.slug}` },
      }
    : { title: "Legal" };
}

/** S-15: terms, privacy, grievance officer and safety guide. */
export default async function LegalPage({ params }: Props) {
  const doc = findLegalDoc((await params).slug);
  if (!doc) notFound();
  return (
    <Container className="py-10">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Legal pages">
          <ul className="flex flex-wrap gap-1 lg:sticky lg:top-24 lg:flex-col">
            {LEGAL_DOCS.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/legal/${d.slug}`}
                  aria-current={d.slug === doc.slug ? "page" : undefined}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-[15px] font-medium",
                    d.slug === doc.slug
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-soft hover:bg-white hover:text-ink",
                  )}
                >
                  {d.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{doc.title}</h1>
          <p className="mt-2 text-lg text-ink-muted">{doc.summary}</p>
          {doc.slug !== "safety" ? (
            <Notice tone="warning" icon={<FileWarning />} className="mt-6" title="Draft, not final">
              This page is a first draft for review by a lawyer before launch. Text in [square
              brackets] is filled in once the company is registered.
            </Notice>
          ) : null}
          <div className="mt-8 space-y-8">
            {doc.sections.map((s) => (
              <section key={s.h}>
                <h2 className="text-xl font-bold text-ink">{s.h}</h2>
                {s.p.length > 1 && doc.slug === "safety" ? (
                  <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-brand-500">
                    {s.p.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                ) : (
                  s.p.map((t) => (
                    <p key={t} className="mt-3 leading-relaxed text-ink-soft">
                      {t}
                    </p>
                  ))
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    </Container>
  );
}
