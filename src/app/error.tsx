"use client";

import { useEffect } from "react";
import Link from "next/link";

/** Shown when a page throws while rendering. Offers a retry and a way out. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center px-6 py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="display text-[32px] leading-10 text-text">
          Something went wrong
        </h1>
        <p className="mt-4 text-base leading-7 text-text-muted">
          The page hit an error while loading. Your notes are not affected.
          Try again, and if it keeps happening, let us know.
        </p>
        {error.digest && (
          <p className="mt-4 font-mono text-xs text-text-faint">
            Reference {error.digest}
          </p>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <button onClick={reset} className="btn-primary h-11 px-5 text-sm">
            Try again
          </button>
          <Link href="/" className="btn-secondary h-11 px-5 text-sm">
            Go to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
