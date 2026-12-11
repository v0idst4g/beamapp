import type { ReactNode } from "react";
import { RingedNumber } from "./Doodles";

/**
 * One row: a ringed number, what the part does, and the part itself.
 * Rows are separated by a perforation, like pages you could tear apart.
 * An optional handwritten note sits under the demo.
 */
export function FeatureRow({
  index,
  title,
  children,
  demo,
  note,
}: {
  index: string;
  title: string;
  children: ReactNode;
  demo: ReactNode;
  note?: ReactNode;
}) {
  return (
    <div>
      <div className="perforation" />
      <div className="grid gap-8 py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
        <div className="lg:col-span-5">
          <RingedNumber>{index}</RingedNumber>
          <h3 className="display mt-4 text-[28px] leading-9 text-text">
            {title}
          </h3>
          <div className="mt-4 max-w-sm space-y-4 text-base leading-7 text-text-muted">
            {children}
          </div>
        </div>
        <div className="lg:col-span-7">
          {demo}
          {note && (
            <p className="hand mt-5 -rotate-1 text-[24px] sm:pl-6">{note}</p>
          )}
        </div>
      </div>
    </div>
  );
}
