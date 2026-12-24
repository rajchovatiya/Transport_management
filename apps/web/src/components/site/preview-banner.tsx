import { Info } from "lucide-react";

/** Shown on every page during M0 so nobody mistakes sample data for real listings. */
export function PreviewBanner() {
  return (
    <div className="bg-brand-950 px-4 py-2 text-center text-xs font-medium text-brand-100 sm:text-sm">
      <Info className="mr-1.5 inline size-4 -translate-y-px" aria-hidden />
      Design preview (M0). All names, trucks and prices are sample data. Nothing is saved yet.
    </div>
  );
}
