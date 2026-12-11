import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="card-beam p-8">{children}</div>
        <p className="mt-6 text-center text-sm leading-5 text-text-faint">
          <Link
            href="/"
            className="transition-colors duration-150 ease-beam hover:text-text-muted"
          >
            Back to beamday.app
          </Link>
        </p>
      </div>
    </main>
  );
}
