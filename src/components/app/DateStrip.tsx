"use client";

import { recentDays, relativeLabel, dateKeyToDate } from "@/lib/dates";

export function DateStrip({
  selected,
  today,
  onSelect,
}: {
  selected: string;
  today: string;
  onSelect: (date: string) => void;
}) {
  const days = recentDays(today, 14);

  return (
    <aside className="hidden w-16 shrink-0 flex-col items-center gap-1 overflow-y-auto border-r border-border py-4 md:flex">
      {days.map((d) => {
        const isSelected = d === selected;
        const date = dateKeyToDate(d);
        const dayNum = date.getDate();
        const isToday = d === today;
        return (
          <button
            key={d}
            onClick={() => onSelect(d)}
            title={relativeLabel(d, today)}
            aria-current={isSelected ? "date" : undefined}
            className={`relative flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-center transition-colors duration-150 ease-beam ${
              isSelected
                ? "bg-accent text-accent-ink"
                : "text-text-faint hover:bg-surface hover:text-text-muted"
            }`}
          >
            <span className="text-[11px] leading-4">
              {date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2)}
            </span>
            <span className="text-sm font-medium leading-4 tabular-nums">
              {dayNum}
            </span>
            {/* Today keeps a small marker when another day is selected. */}
            {isToday && !isSelected && (
              <span className="absolute bottom-1 h-1 w-1 rounded-full bg-accent-strong" />
            )}
          </button>
        );
      })}
    </aside>
  );
}
