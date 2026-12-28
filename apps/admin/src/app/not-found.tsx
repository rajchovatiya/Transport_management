import { ButtonLink } from "@tx/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl font-bold text-brand-700">404</p>
      <h1 className="mt-3 text-xl font-bold text-ink">This admin page does not exist</h1>
      <p className="mt-1 text-ink-muted">Check the link, or go back to the dashboard.</p>
      <ButtonLink href="/" className="mt-6">
        Go to dashboard
      </ButtonLink>
    </main>
  );
}
