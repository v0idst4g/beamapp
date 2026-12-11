import Link from "next/link";
import { HeroMockup } from "./HeroMockup";
import { Arrow, HeroLamp } from "./Doodles";

/**
 * The desk: ruled lines, the headline with one phrase highlighted, then
 * today's page with the lamp standing on its corner and lighting it.
 * One entrance on load: a short fade and rise.
 */
export function Hero() {
  return (
    <section className="ruled overflow-hidden pt-16">
      <div className="container-beam pt-16 sm:pt-24 lg:pt-28">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <h1 className="display animate-fade-up text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px] lg:col-span-7 lg:text-[64px] lg:leading-[68px] lg:tracking-[-0.03em]">
            A page for each day, and an assistant that{" "}
            <span className="mark">reads it</span>
          </h1>

          <div
            className="animate-fade-up lg:col-span-5 lg:pb-2 lg:pl-8"
            style={{ animationDelay: "50ms" }}
          >
            <p className="max-w-md text-lg leading-7 text-text-muted">
              Beam keeps today&apos;s note and today&apos;s todos side by side.
              Ask what to focus on and the answer comes from what you wrote,
              not from the internet.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="btn-primary h-11 px-5 text-sm">
                Get started
              </Link>
              <a href="#how" className="btn-secondary h-11 px-5 text-sm">
                See how it works
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        className="container-beam relative mt-20 animate-fade-up lg:mt-36"
        style={{ animationDelay: "100ms" }}
      >
        {/* The lamp stands on the corner of the page and lights it. */}
        <HeroLamp className="pointer-events-none absolute -top-[140px] right-6 z-10 hidden h-[428px] w-[346px] text-text md:block" />

        {/* A note in the margin, pointing at the page (wide screens only,
            where there is room for it under the headline). */}
        <div className="pointer-events-none absolute -top-[84px] left-6 z-10 hidden items-end gap-2 lg:flex">
          <p className="hand -rotate-3 text-[26px]">
            a fresh page
            <br />
            every morning
          </p>
          <Arrow className="mb-1 h-9 w-14 rotate-[38deg] text-pen" />
        </div>

        <HeroMockup />
      </div>
    </section>
  );
}
