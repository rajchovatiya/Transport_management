import Link from "next/link";
import { Container } from "@/components/ui/misc";
import { Logo } from "./logo";

const COLUMNS = [
  {
    title: "Send goods",
    links: [
      { href: "/search", label: "Find trucks" },
      { href: "/loads/new", label: "Post a load" },
      { href: "/#how-it-works", label: "How it works" },
    ],
  },
  {
    title: "For transporters",
    links: [
      { href: "/trucks/new", label: "Post your truck" },
      { href: "/routes/new", label: "Publish regular routes" },
      { href: "/dashboard", label: "Agency dashboard" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/#safety", label: "Safety tips" },
      { href: "/login", label: "Log in / Sign up" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-brand-950 text-brand-100">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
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
      <div className="border-t border-white/10">
        <Container className="flex flex-wrap justify-between gap-2 py-5 text-xs text-brand-300">
          <span>© 2026 Transport Exchange (working name). Design preview.</span>
          <span>Terms, privacy and grievance officer pages arrive before launch (M7).</span>
        </Container>
      </div>
    </footer>
  );
}
