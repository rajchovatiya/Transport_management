"use client";

import { MessageCircle, Search, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";
import { EmptyState } from "@tx/ui/empty-state";
import { Input } from "@tx/ui/field";
import { HELP_TOPICS } from "@/lib/help-data";
import { Faq } from "./faq";

/** S-13: help topics with a search box that filters questions as you type. */
export function HelpCentre() {
  const [q, setQ] = useState("");
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const topics = HELP_TOPICS.map((t) => ({
    ...t,
    items: t.items.filter((i) => words.every((w) => `${i.q} ${i.a}`.toLowerCase().includes(w))),
  })).filter((t) => t.items.length > 0);
  const total = topics.reduce((n, t) => n + t.items.length, 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Help topics" className="hidden lg:block">
        <ul className="sticky top-24 space-y-1">
          {HELP_TOPICS.map((t) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                className="block rounded-lg px-3 py-2 text-[15px] font-medium text-ink-soft hover:bg-white hover:text-ink"
              >
                {t.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div>
        <label htmlFor="help-search" className="sr-only">
          Search help
        </label>
        <Input
          id="help-search"
          type="search"
          icon={<Search />}
          placeholder="Search, e.g. advance, LR, delete account"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="h-14 text-lg"
        />
        {words.length ? (
          <p className="mt-2 text-sm text-ink-muted" role="status">
            {total} {total === 1 ? "answer" : "answers"} found
          </p>
        ) : null}

        <div className="mt-6 space-y-8">
          {topics.map((t) => (
            <section key={t.id} id={t.id} aria-labelledby={`h-${t.id}`} className="scroll-mt-24">
              <h2 id={`h-${t.id}`} className="mb-3 text-xl font-bold text-ink">
                {t.title}
              </h2>
              <Faq items={t.items} />
            </section>
          ))}
          {topics.length === 0 ? (
            <EmptyState
              icon={<Search />}
              title="No answer found"
              text="Try other words, or ask our support team."
              action={<ButtonLink href="/contact">Contact support</ButtonLink>}
            />
          ) : null}
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <MessageCircle className="size-7 text-brand-600" aria-hidden />
            <p className="mt-3 font-semibold text-ink">Still need help?</p>
            <p className="mt-1 text-sm text-ink-muted">
              Write to us. We reply within one working day.
            </p>
            <ButtonLink href="/contact" variant="secondary" className="mt-4">
              Contact support
            </ButtonLink>
          </Card>
          <Card className="p-5">
            <ShieldAlert className="size-7 text-warning" aria-hidden />
            <p className="mt-3 font-semibold text-ink">Safety guide</p>
            <p className="mt-1 text-sm text-ink-muted">
              How to avoid fake loads, advance-money fraud and damaged goods.
            </p>
            <Link
              href="/legal/safety"
              className="mt-4 inline-block font-semibold text-brand-700 hover:underline"
            >
              Read the safety guide
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
