import Link from "next/link";
import { Container } from "@tx/ui/misc";
import { POPULAR_CITIES, POPULAR_LANES, cityHref, laneHref } from "@/lib/seo";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Send goods",
    links: [
      { href: "/search", label: "Find trucks" },
      { href: "/loads/new", label: "Post a load" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/legal/safety", label: "Safety guide" },
    ],
  },
  {
    title: "Have trucks?",
    links: [
      { href: "/for-transporters", label: "For transport agencies" },
      { href: "/for-drivers", label: "For truck drivers" },
      { href: "/trucks/new", label: "Post your truck" },
      { href: "/routes/new", label: "Publish regular routes" },
    ],
  },
  {
    title: "Popular routes",
    links: POPULAR_LANES.slice(0, 5).map(([from, to]) => ({
      href: laneHref(from, to),
      label: `${from} to ${to}`,
    })),
  },
  {
    title: "Help",
    links: [
      { href: "/help", label: "Help centre" },
      { href: "/contact", label: "Contact us" },
      { href: "/about", label: "About us" },
      { href: "/login", label: "Log in / Sign up" },
    ],
  },
];

const LEGAL = [
  { href: "/legal/terms", label: "Terms of use" },
  { href: "/legal/privacy", label: "Privacy policy" },
  { href: "/legal/grievance", label: "Grievance officer" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-brand-950 text-brand-100">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo inverted />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-brand-200">
            Find trucks and loads across India. Free for customers, transport agencies and truck
            drivers.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold text-white">{col.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-brand-200 hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="border-t border-white/10 py-5 text-sm">
        <h3 className="sr-only">Transporters by city</h3>
        <p className="text-brand-300">
          Transporters in{" "}
          {POPULAR_CITIES.map((c, i) => (
            <span key={c}>
              <Link href={cityHref(c)} className="text-brand-200 hover:text-white">
                {c}
              </Link>
              {i < POPULAR_CITIES.length - 1 ? " · " : ""}
            </span>
          ))}
        </p>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-brand-300">
          <span>© 2026 Transport Exchange (working name). Design preview.</span>
          <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-1">
            {LEGAL.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-white">
                {l.label}
              </Link>
            ))}
          </nav>
        </Container>
      </div>
    </footer>
  );
}
