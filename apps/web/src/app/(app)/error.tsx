"use client";

import { RotateCw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import { Button, ButtonLink } from "@tx/ui/button";
import { Card } from "@tx/ui/card";

/** Friendly error page with a retry button. Technical details stay in the console. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <Card className="mx-auto mt-10 max-w-lg p-8 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-warning-soft text-warning">
        <TriangleAlert className="size-7" aria-hidden />
      </span>
      <h1 className="mt-4 text-xl font-bold text-ink">Something went wrong</h1>
      <p className="mt-2 text-ink-soft">
        This page could not load. Please try again. If it keeps happening, check your internet.
      </p>
      {digest ? <p className="mt-2 text-xs text-ink-muted">Error code: {digest}</p> : null}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button onClick={() => retry()}>
          <RotateCw /> Try again
        </Button>
        <ButtonLink href="/dashboard" variant="outline">
          Go to dashboard
        </ButtonLink>
      </div>
    </Card>
  );
}
