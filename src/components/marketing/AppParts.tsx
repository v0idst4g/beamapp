import type { ReactNode } from "react";
import { BeamMark } from "@/components/Logo";
import { CheckIcon, PlusIcon, LogoutIcon } from "@/components/icons";
import type { DemoTodo } from "./day";

/**
 * Static renders of the real app's parts, used by the marketing previews.
 * They mirror components/app/* closely, so what the site shows is what the
 * product looks like. Change one, change the other.
 */

/** The app as a window: frame plus the real app header. */
export function AppWindow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`sheet overflow-hidden text-left ${className}`}
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <span className="inline-flex items-center gap-2">
          <BeamMark className="h-6 w-6" />
          <span className="text-[17px] font-medium leading-none text-text">
            Beam
          </span>
        </span>
        <span className="flex items-center gap-4 text-text-faint">
          <span className="inline-flex items-center gap-2 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Active
          </span>
          <LogoutIcon className="h-4 w-4" />
        </span>
      </div>
      {children}
    </div>
  );
}

/** A plain frame for a fragment of the app (one panel, not the whole window). */
export function Fragment({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`sheet overflow-hidden text-left ${className}`}
    >
      {children}
    </div>
  );
}

export function DateStripPreview({
  days,
}: {
  /** Newest first; the first one is shown as the selected day. */
  days: { weekday: string; day: number }[];
}) {
  return (
    <div className="flex w-16 shrink-0 flex-col items-center gap-1 border-r border-border py-4">
      {days.map((d, i) => (
        <div
          key={d.day}
          className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl ${
            i === 0 ? "bg-accent text-accent-ink" : "text-text-faint"
          }`}
        >
          <span className="text-[11px] leading-4">{d.weekday}</span>
          <span className="text-sm font-medium leading-4 tabular-nums">
            {d.day}
          </span>
        </div>
      ))}
    </div>
  );
}

/** The note header: the day, and the save state on the right. */
export function NoteHeader({ date, status }: { date: string; status: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h3 className="text-lg font-medium text-text">{date}</h3>
      <span className="text-xs text-text-faint">{status}</span>
    </div>
  );
}

export function TodoCheck({ done }: { done: boolean }) {
  return (
    <span
      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-150 ease-beam ${
        done
          ? "border-transparent bg-surface-2 text-text-muted"
          : "border-border-strong"
      }`}
    >
      {done && <CheckIcon className="h-3 w-3" strokeWidth={2} />}
    </span>
  );
}

export function TodoRowPreview({ todo }: { todo: DemoTodo }) {
  return (
    <div className="flex items-start gap-3 rounded-lg px-2 py-2">
      <TodoCheck done={todo.done} />
      <span
        className={`text-sm leading-5 transition-colors duration-150 ease-beam ${
          todo.done ? "text-text-faint line-through" : "text-text"
        }`}
      >
        {todo.text}
        {todo.due && !todo.done && (
          <span className="ml-2 inline-block rounded bg-surface-2 px-1.5 font-mono text-[11px] leading-5 text-text-faint">
            {todo.due}
          </span>
        )}
      </span>
    </div>
  );
}

/** The todo rail: header, the add field, open todos, then the done ones. */
export function TodoRailPreview({ todos }: { todos: DemoTodo[] }) {
  const open = todos.filter((t) => !t.done);
  const done = todos.filter((t) => t.done);
  return (
    <div className="flex h-full flex-col px-4 pb-6 pt-8">
      <div className="flex items-center justify-between px-2">
        <h4 className="text-sm font-medium text-text-muted">Todos</h4>
        <span className="font-mono text-xs tabular-nums text-text-faint">
          {open.length} open
        </span>
      </div>
      <div className="mt-4 flex h-9 items-center gap-2 rounded-lg border border-border-strong bg-surface px-3">
        <PlusIcon className="h-4 w-4 shrink-0 text-text-faint" />
        <span className="text-sm text-text-faint">Add a todo</span>
      </div>
      <div className="mt-3 space-y-0.5">
        {open.map((t) => (
          <TodoRowPreview key={t.text} todo={t} />
        ))}
        {done.length > 0 && (
          <div className="px-2 pb-2 pt-6 text-xs text-text-faint">Done</div>
        )}
        {done.map((t) => (
          <TodoRowPreview key={t.text} todo={t} />
        ))}
      </div>
    </div>
  );
}

/** The closed assistant: the button that sits bottom-right in the app. */
export function AskBeamButton({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex h-10 items-center gap-2 rounded-xl border border-border-strong bg-surface px-4 text-sm text-text ${className}`}
    >
      <BeamMark className="h-5 w-5" />
      Ask Beam
    </span>
  );
}
