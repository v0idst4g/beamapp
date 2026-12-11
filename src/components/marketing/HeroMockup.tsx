import {
  AppWindow,
  DateStripPreview,
  NoteHeader,
  TodoRailPreview,
  AskBeamButton,
} from "./AppParts";
import { DAYS, stripFor, type SampleDay } from "./day";

/**
 * The day's page as the app shows it: date strip, the note in the reading
 * face, the todos beside it, and the assistant waiting bottom-right.
 * On small screens it stacks the way the real app does (no date strip).
 */
export function HeroMockup({ day = DAYS.hero }: { day?: SampleDay }) {
  return (
    <AppWindow>
      <div className="relative grid md:h-[480px] md:grid-cols-[64px_1fr_320px]">
        <div className="hidden md:flex">
          <DateStripPreview days={stripFor(day)} />
        </div>

        <section className="px-6 pb-8 pt-8 sm:px-8">
          <NoteHeader date={day.label} status="Saved" />
          <div className="mt-6 max-w-[34rem] space-y-4 font-serif text-[18px] leading-8 text-text">
            {day.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <aside className="border-t border-border pb-16 md:border-l md:border-t-0 md:pb-0">
          <TodoRailPreview todos={day.todos} />
        </aside>

        <AskBeamButton className="absolute bottom-5 right-5" />
      </div>
    </AppWindow>
  );
}
