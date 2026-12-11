"use client";

import Link from "next/link";
import { TERMS, REGIONS, formatPrice, priceFor, termLabel } from "@/lib/pricing";
import { useRegion } from "@/lib/useRegion";

/** The one-device prices for each length; the full sheet is on /pricing. */
export function PricingTeaser() {
  const [region] = useRegion();

  return (
    <section id="pricing" className="scroll-mt-16 pt-24 lg:pt-32">
      <div className="container-beam grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 className="display text-[32px] leading-10 text-text sm:text-[40px] sm:leading-[44px]">
            Pay for a month, or for up to a year
          </h2>
          <p className="mt-4 max-w-sm text-base leading-7 text-text-muted">
            Every length includes everything Beam does. Longer terms cost less
            per month, and extra devices cost more.
          </p>
          <Link href="/pricing" className="link mt-6 inline-block text-sm">
            See full pricing
          </Link>
        </div>

        <div className="lg:col-span-7">
          <dl className="border-b border-border">
            {TERMS.map((term) => {
              const price = priceFor(region, term, 1);
              if (price === null) return null;
              return (
                <div
                  key={term}
                  className="flex items-baseline justify-between border-t border-border py-4"
                >
                  <dt className="text-base leading-7 text-text-muted">
                    {termLabel(term)}
                  </dt>
                  <dd className="text-2xl font-medium leading-8 tabular-nums text-text">
                    {formatPrice(price, region)}
                  </dd>
                </div>
              );
            })}
          </dl>
          <p className="mt-4 text-sm leading-5 text-text-faint">
            For one device, in {region} ({REGIONS[region].name})
          </p>
        </div>
      </div>
    </section>
  );
}
