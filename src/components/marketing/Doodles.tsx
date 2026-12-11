import type { ReactNode } from "react";

/**
 * Marks made by hand: the pen strokes someone leaves on their own notebook.
 * They are drawn in the pen colour and sit on the marketing pages only,
 * never inside a picture of the app, so nothing here pretends to be a
 * feature. All decorative, so all hidden from screen readers.
 */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** A quick double underline. Stretches to the width it is given. */
export function Underline({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 16"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        {...stroke}
        strokeWidth="3"
        d="M3 7 C40 3 78 10 118 6 S196 3 237 8"
      />
      <path
        {...stroke}
        strokeWidth="2"
        d="M26 13 C70 10 120 14 168 11 S214 10 226 12"
      />
    </svg>
  );
}

/** A loop drawn round something, not quite closed. */
export function Loop({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 80"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        {...stroke}
        strokeWidth="2.5"
        vectorEffect="non-scaling-stroke"
        d="M118 9 C70 2 14 12 8 38 C3 62 60 76 112 73 C160 70 194 56 192 36 C190 16 150 6 96 8 C80 9 66 12 56 16"
      />
    </svg>
  );
}

/** A curved arrow. Rotate or flip it with classes to aim it. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 70" aria-hidden="true">
      <path {...stroke} strokeWidth="2.5" d="M5 8 C22 44 62 60 108 52" />
      <path {...stroke} strokeWidth="2.5" d="M90 40 L110 52 L92 64" />
    </svg>
  );
}

/** A tick, the way you'd tick something off a list. */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 24" aria-hidden="true">
      <path {...stroke} strokeWidth="3" d="M3 13 L10 20 L25 4" />
    </svg>
  );
}

/** A number in a hand-drawn ring, for the steps of a list. */
export function RingedNumber({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-flex h-11 w-12 items-center justify-center text-pen">
      <Loop className="absolute inset-0 h-full w-full" />
      <span className="hand text-[26px]">{children}</span>
    </span>
  );
}

/**
 * The desk lamp from the logo, drawn large, standing on the top edge of the
 * page and throwing its beam down across it. Lay it over the app window so
 * that y = 170 of its 420 × 520 box sits on the window's top edge.
 */
export function HeroLamp({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 420 520"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="lamp-beam"
          x1="264"
          y1="84"
          x2="130"
          y2="500"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.38" />
          <stop offset="0.5" stopColor="var(--accent)" stopOpacity="0.12" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* the beam, from the mouth of the shade down across the page */}
      <path d="M230.7 62.4 297.5 106.4 262 520H-60Z" fill="url(#lamp-beam)" />
      {/* the bulb, half hidden by the shade */}
      <circle cx="262" cy="87" r="12" fill="var(--accent)" />
      <g
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* base, sitting on the edge of the page */}
        <path d="M342 165h64" strokeWidth="9" />
        {/* lower and upper arm */}
        <path d="M374 160 388 88 300 40" />
        {/* shade */}
        <path
          d="M286 29.4 306 42.6 297.5 106.4 230.7 62.4Z"
          fill="currentColor"
        />
      </g>
      {/* the elbow joint */}
      <circle cx="388" cy="88" r="6" fill="var(--page)" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}

/**
 * A tear-off day calendar: one sheet per day, which is the whole idea of
 * the product. The sheets behind it are the days still to come.
 */
export function DayPage({
  month,
  day,
  weekday,
  className = "",
}: {
  month: string;
  day: number;
  weekday: string;
  className?: string;
}) {
  return (
    // Always paper, whatever the theme: it is a physical sheet.
    <div
      className={`paper relative w-[112px] select-none ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-x-1 -bottom-2 top-2 rounded-lg border border-border-strong bg-surface" />
      <div className="absolute inset-x-0.5 -bottom-1 top-1 rounded-lg border border-border-strong bg-surface" />
      <div className="relative overflow-hidden rounded-lg border border-border-strong bg-surface shadow-[0_10px_24px_-12px_rgba(38,30,20,0.4)]">
        <div className="flex h-7 items-center justify-center bg-redline text-xs font-medium text-white">
          {month}
        </div>
        <div className="px-3 pb-3 pt-2 text-center">
          <div className="font-serif text-[48px] leading-none tabular-nums text-text">
            {day}
          </div>
          <div className="mt-1 text-xs leading-4 text-text-muted">{weekday}</div>
        </div>
      </div>
    </div>
  );
}
