"use client";

import { Menu, Package, Search, Truck, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/misc";
import { cn } from "@/lib/cn";
import { Logo } from "./logo";

const NAV = [
  { href: "/search", label: "Find trucks", icon: Search },
  { href: "/loads/new", label: "Post a load", icon: Package },
  { href: "/trucks/new", label: "Post your truck", icon: Truck },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-3 py-2 text-[15px] font-medium transition-colors",
                pathname.startsWith(item.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-ink-soft hover:bg-slate-100 hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost">
            Log in
          </ButtonLink>
          <ButtonLink href="/dashboard">My dashboard</ButtonLink>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-ink hover:bg-slate-100 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </Container>

      {open ? (
        <div className="border-t border-line bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-base font-medium text-ink hover:bg-slate-50"
              >
                <item.icon className="size-5 text-brand-600" aria-hidden />
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <ButtonLink href="/login" variant="outline" onClick={() => setOpen(false)}>
                Log in
              </ButtonLink>
              <ButtonLink href="/dashboard" onClick={() => setOpen(false)}>
                My dashboard
              </ButtonLink>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
