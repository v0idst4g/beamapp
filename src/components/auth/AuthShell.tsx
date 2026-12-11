import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { NoteHeader, TodoRowPreview } from "@/components/marketing/AppParts";
import { HeroLamp, Tick } from "@/components/marketing/Doodles";
import { DAY_LABEL, NOTE_PARAGRAPHS, TODOS } from "@/components/marketing/day";
import { COMPANY } from "@/lib/constants";

const facts = [
  "One page per day: a note, with that day's todos beside it",
  "An assistant that reads only the page you are on",
  "Cancel anytime, and download or delete everything you wrote",
];

/**
 * The frame for sign-up, log-in and password pages. The form sits on the
 * left under the logo; on wide screens the right half shows what you are
 * signing up for: today's page under the lamp, and three plain facts.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="flex flex-col px-6 py-6 sm:px-10">
        <header className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-sm">{children}</div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs leading-5 text-text-faint">
          <span>
            © {new Date().getFullYear()} {COMPANY}
          </span>
          <span className="flex gap-4">
            <Link href="/terms" className="transition-colors duration-150 ease-beam hover:text-text-muted">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors duration-150 ease-beam hover:text-text-muted">
              Privacy
            </Link>
            <Link href="/contact" className="transition-colors duration-150 ease-beam hover:text-text-muted">
              Contact
            </Link>
          </span>
        </footer>
      </section>

      <aside
        className="ruled relative hidden items-center justify-center overflow-hidden border-l border-border bg-bg-deep px-12 py-16 lg:flex"
        aria-hidden="true"
      >
        <div className="relative w-full max-w-md">
          {/* The lamp stands on the corner of the page and lights it. */}
          <HeroLamp className="pointer-events-none absolute -right-3 -top-[119px] z-10 h-[364px] w-[294px] text-text" />

          <div className="sheet overflow-hidden">
            <div className="px-6 pb-6 pt-7">
              <NoteHeader date={DAY_LABEL} status="Saved" />
              <div className="mt-5 space-y-3 font-serif text-[17px] leading-7 text-text">
                {NOTE_PARAGRAPHS.slice(0, 2).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="border-t border-border px-4 py-3">
              {TODOS.slice(0, 3).map((todo) => (
                <TodoRowPreview key={todo.text} todo={todo} />
              ))}
            </div>
          </div>

          <ul className="mt-10 space-y-3">
            {facts.map((fact) => (
              <li key={fact} className="flex items-start gap-3">
                <Tick className="mt-1 h-4 w-5 shrink-0 text-pen" />
                <span className="text-[15px] leading-6 text-text-muted">
                  {fact}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </main>
  );
}
