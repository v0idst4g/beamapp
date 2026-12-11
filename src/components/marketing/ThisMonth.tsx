"use client";

import { useEffect, useState } from "react";
import { Loop } from "./Doodles";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

/**
 * This month as a small wall calendar, with today ringed by hand. Days gone
 * by are crossed through lightly, the way you'd strike them off. It uses
 * the visitor's own date, so it is drawn after the page loads.
 */
export function ThisMonth() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  // Hold the space so nothing jumps when the calendar appears.
  if (!now) return <div className="h-[296px] w-[280px]" aria-hidden="true" />;

  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Monday-first: how many blank cells come before the 1st.
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div
      // Always paper, whatever the theme: it is a calendar on the wall.
      className="paper sheet w-[280px] rotate-[1.5deg] overflow-hidden"
      aria-hidden="true"
    >
      <div className="flex h-9 items-center justify-between bg-redline px-4 text-sm font-medium text-white">
        <span>{now.toLocaleDateString("en-GB", { month: "long" })}</span>
        <span className="tabular-nums">{year}</span>
      </div>
      <div className="grid grid-cols-7 gap-y-1 px-3 pb-4 pt-3 text-center">
        {WEEKDAYS.map((d, i) => (
          <span key={i} className="text-[11px] leading-6 text-text-faint">
            {d}
          </span>
        ))}
        {cells.map((day, i) =>
          day === null ? (
            <span key={i} />
          ) : (
            <span
              key={i}
              className={`relative flex h-8 items-center justify-center text-sm tabular-nums ${
                day === today
                  ? "font-medium text-text"
                  : day < today
                    ? "text-text-faint line-through decoration-[color:var(--border-strong)]"
                    : "text-text-muted"
              }`}
            >
              {day === today && (
                <Loop className="absolute -inset-x-0.5 -inset-y-0.5 h-9 w-[calc(100%+4px)] text-pen" />
              )}
              {day}
            </span>
          )
        )}
      </div>
    </div>
  );
}
