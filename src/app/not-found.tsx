import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/marketing/Nav";
import { Footer } from "@/components/marketing/Footer";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="container-beam pb-24 pt-32 lg:pb-32 lg:pt-40">
        <div className="max-w-xl">
          <p className="font-mono text-xs tabular-nums text-text-faint">404</p>
          <h1 className="display mt-4 text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
            There is no page here
          </h1>
          <p className="mt-4 text-lg leading-7 text-text-muted">
            The link may be old, or the address may have a typo in it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/" className="btn-primary h-11 px-5 text-sm">
              Go to the home page
            </Link>
            <Link href="/contact" className="btn-secondary h-11 px-5 text-sm">
              Contact us
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
