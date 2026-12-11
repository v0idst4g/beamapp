"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { BeamMark } from "@/components/Logo";
import { SendIcon } from "@/components/icons";
import { Fragment, NoteHeader, TodoRailPreview } from "./AppParts";
import { DAYS, type DemoTodo } from "./day";

/*
 * Three fragments of the app, each showing one thing it does. Each plays
 * once when it scrolls into view and then holds its final state; with
 * reduced motion it shows the final state straight away. Nothing loops.
 */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Caret() {
  return (
    <span
      className="ml-px inline-block h-[1.1em] w-px translate-y-[0.2em] bg-text"
      style={{ animation: "caret-blink 1.1s step-end infinite" }}
    />
  );
}

/* 1. Write: the note is typed, and the save state follows it. */

const WRITE_TEXT = DAYS.write.paragraphs[0];
const ASK_QUESTION = DAYS.ask.question ?? "";
const ASK_REPLY = DAYS.ask.reply ?? "";

export function WriteDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const done = typed >= WRITE_TEXT.length;

  useEffect(() => {
    if (reduced) {
      setTyped(WRITE_TEXT.length);
      return;
    }
    if (!inView) return;
    let cancelled = false;
    (async () => {
      await sleep(400);
      for (let i = 1; i <= WRITE_TEXT.length; i++) {
        if (cancelled) return;
        setTyped(i);
        await sleep(24);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [inView, reduced]);

  return (
    <div ref={ref}>
      <Fragment className="h-[240px] px-6 pt-8 sm:px-8">
        <NoteHeader
          date={DAYS.write.label}
          status={typed === 0 ? "" : done ? "Saved" : "Saving…"}
        />
        <p className="mt-6 font-serif text-[18px] leading-8 text-text">
          {WRITE_TEXT.slice(0, typed)}
          {!done && <Caret />}
        </p>
      </Fragment>
    </div>
  );
}

/* 2. Ask: the assistant open beside the note, answering from the page. */

export function AskDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  const [asked, setAsked] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    if (reduced) {
      setAsked(true);
      setTyped(ASK_REPLY.length);
      return;
    }
    if (!inView) return;
    let cancelled = false;
    (async () => {
      await sleep(500);
      if (cancelled) return;
      setAsked(true);
      await sleep(500);
      if (cancelled) return;
      setThinking(true);
      await sleep(900);
      if (cancelled) return;
      setThinking(false);
      for (let i = 1; i <= ASK_REPLY.length; i++) {
        if (cancelled) return;
        setTyped(i);
        await sleep(14);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [inView, reduced]);

  return (
    <div ref={ref}>
      <Fragment className="grid h-[440px] sm:grid-cols-[1fr_320px]">
        {/* the note, behind the open panel */}
        <div className="hidden px-6 pt-8 sm:block">
          <NoteHeader date={DAYS.ask.label} status="Saved" />
          <div className="mt-6 space-y-4 font-serif text-[16px] leading-7 text-text-muted">
            {DAYS.ask.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        {/* the Beam panel */}
        <div className="flex min-h-0 flex-col border-border bg-surface sm:border-l">
          <div className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
            <BeamMark className="h-6 w-6" />
            <div>
              <div className="text-sm font-medium leading-5 text-text">Beam</div>
              <div className="text-xs leading-4 text-text-faint">
                sees your note &amp; todos for {DAYS.ask.label}
              </div>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 px-4 py-4">
            <div
              className="max-w-[85%] self-end rounded-xl rounded-br-[4px] bg-surface-2 px-3 py-2 text-sm leading-5 text-text transition-[opacity,transform] duration-300 ease-beam"
              style={{
                opacity: asked ? 1 : 0,
                transform: asked ? "translateY(0)" : "translateY(6px)",
              }}
            >
              {ASK_QUESTION}
            </div>

            {thinking && (
              <div className="flex h-9 items-center gap-1.5 self-start rounded-xl rounded-bl-[4px] border border-border bg-bg px-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-text-faint"
                    style={{
                      animation: "caret-blink 1s ease-in-out infinite",
                      animationDelay: `${i * 0.18}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {typed > 0 && (
              <div className="max-w-[92%] self-start rounded-xl rounded-bl-[4px] border border-border bg-bg px-3 py-2 text-sm leading-5 text-text">
                {ASK_REPLY.slice(0, typed)}
              </div>
            )}
          </div>

          <div className="shrink-0 border-t border-border p-3">
            <div className="flex items-center gap-2 rounded-2xl border border-border-strong bg-bg p-2 pl-3">
              <span className="flex-1 text-sm text-text-faint">
                Ask about today
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded bg-text text-bg">
                <SendIcon className="h-4 w-4" />
              </span>
            </div>
          </div>
        </div>
      </Fragment>
    </div>
  );
}

/* 3. Todos: one gets checked off and drops into Done. */

export function TodosDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const [todos, setTodos] = useState<DemoTodo[]>(DAYS.todos.todos);

  useEffect(() => {
    const check = () =>
      setTodos((prev) =>
        prev.map((t, i) => (i === 1 ? { ...t, done: true } : t))
      );
    if (reduced) {
      check();
      return;
    }
    if (!inView) return;
    const timer = setTimeout(check, 1200);
    return () => clearTimeout(timer);
  }, [inView, reduced]);

  return (
    <div ref={ref}>
      {/* The page as the app lays it out: the note, with the todos beside it
          on the right. On small screens only the todos are shown. */}
      <Fragment className="grid min-h-[360px] sm:grid-cols-[1fr_300px]">
        <div className="hidden px-6 pt-8 sm:block">
          <NoteHeader date={DAYS.todos.label} status="Saved" />
          <div className="mt-6 space-y-4 font-serif text-[16px] leading-7 text-text-muted">
            {DAYS.todos.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
        <div className="border-border sm:border-l">
          <TodoRailPreview todos={todos} />
        </div>
      </Fragment>
    </div>
  );
}
