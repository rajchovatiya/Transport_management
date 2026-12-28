import { ChevronRight } from "lucide-react";
import Link from "next/link";

/** "Home › Transporters in Rajkot › Rajkot to Delhi". The last item is the current page. */
export function Breadcrumbs({ items }: { items: Array<[string, string]> }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
        {items.map(([name, href], i) => {
          const last = i === items.length - 1;
          return (
            <li key={href} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className="font-medium text-ink-soft">
                  {name}
                </span>
              ) : (
                <>
                  <Link href={href} className="hover:text-brand-700 hover:underline">
                    {name}
                  </Link>
                  <ChevronRight className="size-4" aria-hidden />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
