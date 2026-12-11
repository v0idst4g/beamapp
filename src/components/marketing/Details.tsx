import Link from "next/link";
import { CHAT_LIMITS } from "@/lib/access";

/**
 * The specifics, before anyone signs up: how the app behaves in numbers,
 * and what it does not do. Every line is taken from how the code works;
 * keep them in step with it.
 */

const numbers: { figure: string; label: string }[] = [
  { figure: "1", label: "note per day, with that day's todos beside it" },
  {
    figure: "0.8s",
    label: "after you stop typing, the note has saved itself",
  },
  { figure: "14", label: "days of earlier pages in the day strip" },
  {
    figure: String(CHAT_LIMITS.perHour),
    label: `messages to the assistant an hour, ${CHAT_LIMITS.perDay} a day`,
  },
  { figure: "1–4", label: "devices signed in at once, depending on your plan" },
  {
    figure: "1",
    label: "file holds everything you wrote, yours to download anytime",
  },
];

const limits: string[] = [
  "No folders, tags or search. You find a page by its date.",
  "No sharing or collaboration. A page is yours alone.",
  "No phone app. Beam runs in a browser, and on a phone it shows today's page only.",
  "Todos don't roll over. What isn't done stays on the day you wrote it.",
  "No offline mode. You need a connection for a note to save.",
  "No calendar, email or other integrations.",
];

export function Details() {
  return (
    <section id="details" className="scroll-mt-16 pt-24 lg:pt-32">
      <div className="container-beam">
        <div className="max-w-xl">
          <h2 className="display text-[32px] leading-10 text-text sm:text-[40px] sm:leading-[44px]">
            The details, before you sign up
          </h2>
          <p className="mt-4 text-base leading-7 text-text-muted">
            How Beam behaves, in numbers, and the things it doesn&apos;t do.
            Each part is explained step by step in the{" "}
            <Link href="/help" className="link">
              help pages
            </Link>
            .
          </p>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-8">
          <dl className="grid gap-x-8 sm:grid-cols-2 lg:col-span-7">
            {numbers.map((n) => (
              <div
                key={n.label}
                className="flex items-baseline gap-4 border-t border-border py-5"
              >
                <dt className="w-16 shrink-0 font-serif text-[32px] leading-9 tabular-nums text-text">
                  {n.figure}
                </dt>
                <dd className="text-[15px] leading-6 text-text-muted">
                  {n.label}
                </dd>
              </div>
            ))}
          </dl>

          <div className="lg:col-span-5 lg:pl-8">
            <h3 className="text-base font-medium leading-7 text-text">
              What Beam doesn&apos;t do
            </h3>
            <ul className="mt-3 border-b border-border">
              {limits.map((limit) => (
                <li
                  key={limit}
                  className="border-t border-border py-3 text-[15px] leading-6 text-text-muted"
                >
                  {limit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
