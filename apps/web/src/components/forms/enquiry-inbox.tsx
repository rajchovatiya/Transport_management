"use client";

import { formatDate, formatDayLabel, formatINR, formatTime, formatWeight } from "@tx/utils";
import { ArrowLeft, CircleCheck, FileText, Inbox, Send, ShieldAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useRole } from "@/components/app/role-context";
import { EnquiryStatusBadge } from "@/components/dashboard/shared";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/field";
import { Avatar } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { SAMPLE_ENQUIRIES, type ChatMessage, type Enquiry } from "@/lib/mock";

const QUOTE_INCLUDES = ["Loading", "Unloading", "Toll", "GST"];

export function EnquiryInbox({ initialId }: { initialId?: string }) {
  const { role } = useRole();
  const viewer: ChatMessage["from"] = role === "customer" ? "customer" : "carrier";

  const [enquiries, setEnquiries] = useState<Enquiry[]>(SAMPLE_ENQUIRIES);
  const [selectedId, setSelectedId] = useState(
    SAMPLE_ENQUIRIES.some((e) => e.id === initialId) ? initialId : SAMPLE_ENQUIRIES[0]?.id,
  );
  const [mobileChat, setMobileChat] = useState(Boolean(initialId));
  const [text, setText] = useState("");
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteDays, setQuoteDays] = useState("2");
  const [quoteIncludes, setQuoteIncludes] = useState<string[]>(["Loading", "Toll"]);

  const selected = enquiries.find((e) => e.id === selectedId);
  const counterpart = (e: Enquiry) => (viewer === "customer" ? e.carrier.name : e.customer);

  function open(id: string) {
    setSelectedId(id);
    setMobileChat(true);
    setEnquiries((list) => list.map((e) => (e.id === id ? { ...e, unread: 0 } : e)));
  }

  function append(message: Omit<ChatMessage, "id" | "at">, status?: Enquiry["status"]) {
    if (!selected) return;
    const at = new Date().toISOString();
    setEnquiries((list) =>
      list.map((e) =>
        e.id === selected.id
          ? {
              ...e,
              lastAt: at,
              status: status ?? (e.status === "New" ? "Replied" : e.status),
              messages: [...e.messages, { ...message, id: `local-${e.messages.length + 1}`, at }],
            }
          : e,
      ),
    );
  }

  function send(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    append({ from: viewer, text: text.trim() });
    setText("");
  }

  function sendQuote(e: FormEvent) {
    e.preventDefault();
    const amount = Number(quoteAmount);
    if (!(amount > 0)) return;
    append(
      {
        from: "carrier",
        quote: {
          amount,
          includes: quoteIncludes,
          transitDays: Math.max(1, Number(quoteDays) || 1),
          validTill: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        },
      },
      "Quote sent",
    );
    setQuoteOpen(false);
    setQuoteAmount("");
  }

  return (
    <Card className="grid h-[calc(100dvh-13rem)] min-h-[32rem] overflow-hidden md:grid-cols-[20rem_1fr]">
      {/* List */}
      <div
        className={cn(
          "flex min-h-0 flex-col border-line md:border-r",
          mobileChat && "hidden md:flex",
        )}
      >
        <div className="border-b border-line px-4 py-3">
          <p className="font-semibold text-ink">All enquiries</p>
          <p className="text-sm text-ink-muted">
            {enquiries.filter((e) => e.unread > 0).length} unread · {enquiries.length} total
          </p>
        </div>
        <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
          {enquiries.map((e) => {
            const last = e.messages[e.messages.length - 1];
            const preview = last?.quote
              ? `Quote: ${formatINR(last.quote.amount)}`
              : (last?.text ?? "");
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => open(e.id)}
                  className={cn(
                    "flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50",
                    e.id === selectedId && "bg-brand-50/70 hover:bg-brand-50",
                  )}
                  aria-current={e.id === selectedId ? "true" : undefined}
                >
                  <Avatar name={counterpart(e)} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "truncate text-ink",
                          e.unread > 0 ? "font-bold" : "font-semibold",
                        )}
                      >
                        {counterpart(e)}
                      </span>
                      <span className="shrink-0 text-xs text-ink-muted">
                        {formatDate(e.lastAt, { withYear: false })}
                      </span>
                    </span>
                    <span className="block truncate text-sm text-ink-soft">
                      {e.from} → {e.to}
                    </span>
                    <span className="mt-0.5 flex items-center justify-between gap-2">
                      <span className="truncate text-sm text-ink-muted">{preview}</span>
                      {e.unread > 0 ? (
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white">
                          {e.unread}
                        </span>
                      ) : null}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Chat */}
      {selected ? (
        <div className={cn("flex min-h-0 flex-col", !mobileChat && "hidden md:flex")}>
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <button
              type="button"
              onClick={() => setMobileChat(false)}
              className="-ml-1 rounded-lg p-1.5 text-ink-soft hover:bg-slate-100 md:hidden"
              aria-label="Back to all enquiries"
            >
              <ArrowLeft className="size-5" />
            </button>
            <Avatar name={counterpart(selected)} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{counterpart(selected)}</p>
              <p className="truncate text-sm text-ink-muted">
                {selected.from} → {selected.to} · {formatDate(selected.date, { withYear: false })} ·{" "}
                {formatWeight(selected.weightKg)} · {selected.vehicle}
              </p>
            </div>
            <EnquiryStatusBadge status={selected.status} />
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-canvas px-4 py-4">
            <p className="text-center text-xs font-medium text-ink-muted">
              Enquiry {selected.id} · {selected.goods}
            </p>
            {selected.messages.map((m, i) => {
              const prev = selected.messages[i - 1];
              const showDay = !prev || formatDayLabel(prev.at) !== formatDayLabel(m.at);
              const mine = m.from === viewer;
              return (
                <div key={m.id}>
                  {showDay ? (
                    <p className="my-2 text-center text-xs font-semibold text-ink-muted">
                      {formatDayLabel(m.at)}
                    </p>
                  ) : null}
                  {m.from === "system" ? (
                    <p className="mx-auto w-fit rounded-full bg-success-soft px-3 py-1 text-center text-sm font-medium text-green-800">
                      <CircleCheck className="mr-1 inline size-4" aria-hidden />
                      {m.text}
                    </p>
                  ) : m.quote ? (
                    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
                      <div className="w-full max-w-xs rounded-2xl border-2 border-brand-200 bg-white p-4 shadow-card">
                        <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-brand-700 uppercase">
                          <FileText className="size-4" aria-hidden /> Quote
                        </p>
                        <p className="tabular mt-1 text-2xl font-bold text-ink">
                          {formatINR(m.quote.amount)}
                        </p>
                        <p className="text-sm text-ink-soft">
                          Includes:{" "}
                          {m.quote.includes.length ? m.quote.includes.join(", ") : "only freight"}
                        </p>
                        <p className="text-sm text-ink-soft">
                          Reaches in {m.quote.transitDays}{" "}
                          {m.quote.transitDays === 1 ? "day" : "days"} · Valid till{" "}
                          {formatDate(m.quote.validTill, { withYear: false })}
                        </p>
                        {viewer === "customer" && selected.status !== "Booked" ? (
                          <ButtonLink
                            href="/bookings/TX-2612-000123"
                            size="sm"
                            full
                            className="mt-3"
                          >
                            Accept quote
                          </ButtonLink>
                        ) : (
                          <p className="mt-2 text-xs text-ink-muted">
                            {selected.status === "Booked" ? "Accepted" : "Waiting for the customer"}{" "}
                            · {formatTime(m.at)}
                          </p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
                      <div
                        className={cn(
                          "max-w-[80%] rounded-2xl px-3.5 py-2 text-[15px]",
                          mine
                            ? "rounded-br-md bg-brand-600 text-white"
                            : "rounded-bl-md bg-white text-ink shadow-card",
                        )}
                      >
                        <p className="whitespace-pre-wrap">{m.text}</p>
                        <p
                          className={cn(
                            "mt-0.5 text-right text-[11px]",
                            mine ? "text-brand-100" : "text-ink-muted",
                          )}
                        >
                          {formatTime(m.at)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <form onSubmit={send} className="flex items-end gap-2 border-t border-line bg-white p-3">
            {viewer === "carrier" ? (
              <Button
                variant="secondary"
                onClick={() => setQuoteOpen(true)}
                className="h-12 shrink-0"
              >
                <FileText /> <span className="hidden sm:inline">Send quote</span>
              </Button>
            ) : null}
            <Input
              aria-label="Type a message"
              placeholder="Type a message"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="flex-1"
            />
            <Button
              type="submit"
              className="h-12 shrink-0"
              aria-label="Send message"
              disabled={!text.trim()}
            >
              <Send />
            </Button>
          </form>
          <p className="flex items-center justify-center gap-1.5 bg-white px-3 pb-2 text-center text-xs text-ink-muted">
            <ShieldAlert className="size-3.5" aria-hidden /> Never share OTPs or pay advance before
            the truck arrives.
          </p>
        </div>
      ) : (
        <div className="hidden flex-col items-center justify-center text-ink-muted md:flex">
          <Inbox className="size-12" aria-hidden />
          <p className="mt-2">Choose an enquiry to read it</p>
        </div>
      )}

      <Dialog open={quoteOpen} onClose={() => setQuoteOpen(false)} title="Send a quote">
        <form onSubmit={sendQuote} className="grid gap-4">
          <Field label="Final price for the full truck" htmlFor="quote-amount">
            <Input
              id="quote-amount"
              inputMode="numeric"
              placeholder="e.g. 30000"
              icon={<span className="text-base font-semibold">₹</span>}
              value={quoteAmount}
              onChange={(e) => setQuoteAmount(e.target.value.replace(/\D/g, ""))}
              autoFocus
            />
          </Field>
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-ink">Price includes</legend>
            <div className="grid grid-cols-2 gap-2">
              {QUOTE_INCLUDES.map((item) => (
                <label
                  key={item}
                  className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5"
                >
                  <input
                    type="checkbox"
                    className="size-5 accent-brand-600"
                    checked={quoteIncludes.includes(item)}
                    onChange={(e) =>
                      setQuoteIncludes((list) =>
                        e.target.checked ? [...list, item] : list.filter((x) => x !== item),
                      )
                    }
                  />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Reaches in (days)" htmlFor="quote-days">
            <Input
              id="quote-days"
              inputMode="numeric"
              value={quoteDays}
              onChange={(e) => setQuoteDays(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
          <Button type="submit" size="lg" full disabled={!(Number(quoteAmount) > 0)}>
            Send quote
          </Button>
          <p className="text-center text-xs text-ink-muted">
            The customer sees it at once. A quote is valid for 48 hours.
          </p>
        </form>
      </Dialog>
    </Card>
  );
}
