"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { longLabel } from "@/lib/dates";

type SaveState = "idle" | "saving" | "saved" | "error";

export function NoteEditor({
  date,
  userId,
}: {
  date: string;
  userId: string;
}) {
  const supabase = createClient();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [save, setSave] = useState<SaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedDate = useRef<string>("");

  // Load the note whenever the selected date changes.
  useEffect(() => {
    let active = true;
    setLoading(true);
    setSave("idle");
    supabase
      .from("notes")
      .select("body")
      .eq("user_id", userId)
      .eq("note_date", date)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setBody(data?.body ?? "");
        loadedDate.current = date;
        setLoading(false);
      });
    return () => {
      active = false;
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, userId]);

  const persist = useCallback(
    async (value: string) => {
      setSave("saving");
      // Clearing a note deletes it: an empty day leaves no row behind.
      const { error } =
        value.trim() === ""
          ? await supabase
              .from("notes")
              .delete()
              .eq("user_id", userId)
              .eq("note_date", date)
          : await supabase.from("notes").upsert(
              {
                user_id: userId,
                note_date: date,
                body: value,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "user_id,note_date" }
            );
      setSave(error ? "error" : "saved");
    },
    [supabase, userId, date]
  );

  function onChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const value = e.target.value;
    setBody(value);
    // Don't save until the note for this date has finished loading.
    if (loadedDate.current !== date) return;
    setSave("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => persist(value), 800);
  }

  const statusLabel =
    save === "saving"
      ? "Saving…"
      : save === "saved"
        ? "Saved"
        : save === "error"
          ? "Couldn't save"
          : "";

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-baseline justify-between gap-4 px-6 pt-8 sm:px-8">
        <h1 className="text-lg font-medium text-text">{longLabel(date)}</h1>
        <span
          className={`text-xs ${
            save === "error" ? "text-danger" : "text-text-faint"
          }`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="relative flex-1 px-6 pb-8 pt-6 sm:px-8">
        {loading ? (
          <div className="space-y-4 pt-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-surface-2" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
          </div>
        ) : (
          // The note is set in the reading face; the chrome around it is not.
          <textarea
            value={body}
            onChange={onChange}
            spellCheck
            placeholder="Start writing"
            className="h-full w-full max-w-[34rem] resize-none bg-transparent font-serif text-[18px] leading-8 text-text outline-none placeholder:text-text-faint"
          />
        )}
      </div>
    </div>
  );
}
