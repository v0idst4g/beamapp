import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { HeroMockup } from "@/components/marketing/HeroMockup";
import { DAYS } from "@/components/marketing/day";
import { FeatureRow } from "@/components/marketing/FeatureRow";
import { WriteDemo, AskDemo, TodosDemo } from "@/components/marketing/demos";
import { TrustBand } from "@/components/marketing/TrustBand";
import { ClosingCTA } from "@/components/marketing/ClosingCTA";

export const metadata: Metadata = {
  title: "Features",
  description:
    "What Beam does, part by part: a note for each day, the day's todos beside it, and an assistant that reads both.",
};

const capabilities: { title: string; desc: string }[] = [
  {
    title: "Auto-save",
    desc: "Every keystroke is saved. There is no save button.",
  },
  {
    title: "A page per day",
    desc: "Each day starts on a fresh note, so the page never gets heavy.",
  },
  {
    title: "Recent days",
    desc: "Step back through the date strip to reread what you wrote.",
  },
  {
    title: "Todos beside the note",
    desc: "Your tasks sit next to your thinking, not in a separate app.",
  },
  {
    title: "Optional due dates",
    desc: "Add a date when it matters and leave it off when it does not.",
  },
  {
    title: "Reorder by drag",
    desc: "Pull the day's todos into the order you will do them.",
  },
  {
    title: "An assistant with context",
    desc: "Beam reads your note and todos before it answers.",
  },
  {
    title: "Grounded answers",
    desc: "It will not invent facts about you or your work.",
  },
  {
    title: "Private by default",
    desc: "Your content runs your own Beam and is never used to train models.",
  },
  {
    title: "Yours to delete",
    desc: "Remove a note, a todo or your whole account whenever you like.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <Nav />
      <main>
        {/* header */}
        <section className="overflow-hidden pt-16">
          <div className="container-beam pt-16 sm:pt-24">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <h1 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px] lg:col-span-7">
                A note, the todos, and an assistant that reads both
              </h1>
              <div className="lg:col-span-5 lg:pb-2 lg:pl-8">
                <p className="max-w-md text-lg leading-7 text-text-muted">
                  Those three things share one page per day. Here is how each
                  part works.
                </p>
                <Link
                  href="/signup"
                  className="btn-primary mt-8 h-11 px-5 text-sm"
                >
                  Get started
                </Link>
              </div>
            </div>
          </div>
          <div className="container-beam mt-16 lg:mt-20">
            <HeroMockup day={DAYS.features} />
          </div>
        </section>

        {/* each part in detail */}
        <section className="container-beam pt-24 lg:pt-32">
          <FeatureRow index="1" title="A note for every day" demo={<WriteDemo />}>
            <p>
              Open Beam to a blank page and write: plans, half-thoughts, what
              happened. There are no folders, no formatting menus and nothing
              to set up.
            </p>
            <p>
              Everything saves as you type, and the date strip takes you back
              through recent days when you need the thread again.
            </p>
          </FeatureRow>

          <FeatureRow
            index="2"
            title="Todos that live beside the note"
            demo={<TodosDemo />}
          >
            <p>
              Type a task, press Enter, and check it off when it is done. Each
              todo belongs to a day, so the list stays honest about today.
            </p>
            <p>
              Add a due date when something needs one, and drag the todos into
              the order you will tackle them.
            </p>
          </FeatureRow>

          <FeatureRow
            index="3"
            title="An assistant that has read your day"
            demo={<AskDemo />}
          >
            <p>
              Beam can see today&apos;s note and your todos, so its help is
              about what you are working on rather than general advice.
            </p>
            <p>
              Ask what to focus on, break a task down, or think a problem
              through. It will not invent facts about you.
            </p>
          </FeatureRow>
        </section>

        {/* the full list */}
        <section className="pt-24 lg:pt-32">
          <div className="container-beam grid gap-8 lg:grid-cols-12">
            <h2 className="display text-[32px] leading-10 text-text sm:text-[40px] sm:leading-[44px] lg:col-span-5">
              The full list
            </h2>
            <dl className="grid gap-x-8 border-b border-border sm:grid-cols-2 lg:col-span-7">
              {capabilities.map((c) => (
                <div key={c.title} className="border-t border-border py-6">
                  <dt className="text-base font-medium leading-7 text-text">
                    {c.title}
                  </dt>
                  <dd className="mt-1 text-[15px] leading-6 text-text-muted">
                    {c.desc}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <TrustBand />
        <ClosingCTA />
      </main>
      <Footer />
    </>
  );
}
