import type { ReactNode } from "react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";

export function LegalLayout({
  title,
  updated,
  children,
}: {
  title: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Nav />
      <main className="container-beam pb-24 pt-32 lg:pb-32 lg:pt-40">
        <div className="max-w-2xl">
          <h1 className="display text-[40px] leading-[44px] text-text sm:text-[56px] sm:leading-[60px]">
            {title}
          </h1>
          {updated && (
            <p className="mt-4 font-mono text-xs text-text-faint">
              Last updated {updated}
            </p>
          )}
          <div className="legal-prose mt-12">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
