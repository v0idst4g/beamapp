import Link from "next/link";
import { ThisMonth } from "./ThisMonth";
import { Arrow } from "./Doodles";

/** The last word: today is ringed on the calendar, so start today's page. */
export function ClosingCTA() {
  return (
    <section className="pb-24 pt-24 lg:pb-32 lg:pt-32">
      <div className="container-beam">
        <div className="perforation" />
        <div className="grid items-center gap-12 pt-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h2 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
              Start today&apos;s page
            </h2>
            <p className="mt-4 max-w-md text-pretty text-base leading-7 text-text-muted">
              Create an account, pick a plan and write the first note. It
              takes about a minute.
            </p>
            <Link href="/signup" className="btn-primary mt-8 h-11 px-5 text-sm">
              Get started
            </Link>
          </div>

          <div className="relative flex justify-center lg:col-span-5 lg:justify-end">
            <div className="pointer-events-none absolute -left-2 top-4 hidden lg:block">
              <p className="hand -rotate-6 text-[26px]">you are here</p>
              <Arrow className="ml-10 mt-1 h-10 w-20 text-pen" />
            </div>
            <ThisMonth />
          </div>
        </div>
      </div>
    </section>
  );
}
