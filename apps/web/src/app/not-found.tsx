import { MapPinned } from "lucide-react";
import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <Logo />
      <MapPinned className="mt-10 size-14 text-brand-600" aria-hidden />
      <h1 className="mt-4 text-2xl font-bold text-ink">This page took a wrong turn</h1>
      <p className="mt-2 max-w-sm text-ink-muted">
        We could not find what you were looking for. It may have been removed, or the link is wrong.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/">Go to home</ButtonLink>
        <ButtonLink href="/search" variant="outline">
          Find trucks
        </ButtonLink>
      </div>
    </main>
  );
}
