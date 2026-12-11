import type { Metadata } from "next";
import { Suspense } from "react";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";
import { PricingPlans } from "@/components/marketing/PricingPlans";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Beam pricing by length and number of devices, in pounds for the UK and Canadian dollars for Canada. Cancel anytime.",
};

export default function PricingPage() {
  return (
    <>
      <Nav />
      <main className="container-beam pb-24 pt-32 lg:pb-32 lg:pt-40">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <h1 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
              Pricing
            </h1>
            <p className="mt-4 max-w-sm text-lg leading-7 text-text-muted">
              Pick how long to pay for and how many devices you use. Every
              plan has everything in it, and longer terms cost less per month.
            </p>
          </div>

          <div className="lg:col-span-8">
            <Suspense fallback={<div className="h-[520px]" />}>
              <PricingPlans />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
