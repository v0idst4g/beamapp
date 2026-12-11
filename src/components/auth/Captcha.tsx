"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshIcon } from "@/components/icons";

export type CaptchaValue = { token: string; answer: string };

type Challenge = { token: string; prompt: string; svg?: string };

/**
 * A small check that a person is filling in the form: five calendar days,
 * one ringed by hand, type the ringed one. There is a question in words for
 * anyone who can't use the picture. The answer is checked on the server,
 * together with the token the challenge came with.
 *
 * Change `reloadKey` to fetch a new challenge (after a wrong answer).
 */
export function Captcha({
  onChange,
  reloadKey = 0,
}: {
  onChange: (value: CaptchaValue) => void;
  reloadKey?: number;
}) {
  const [kind, setKind] = useState<"ring" | "sum">("ring");
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [answer, setAnswer] = useState("");
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0);

  const load = useCallback(async () => {
    setChallenge(null);
    setAnswer("");
    setFailed(false);
    try {
      const res = await fetch(`/api/captcha${kind === "sum" ? "?kind=sum" : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("captcha unavailable");
      const data = (await res.json()) as Challenge;
      setChallenge(data);
      onChange({ token: data.token, answer: "" });
    } catch {
      setFailed(true);
    }
  }, [kind, onChange]);

  useEffect(() => {
    load();
  }, [load, reloadKey, round]);

  const prompt = failed
    ? "The quick check didn't load"
    : (challenge?.prompt ?? "Loading a quick check…");

  return (
    <div>
      <label
        htmlFor="captcha-answer"
        className="mb-2 block text-sm leading-5 text-text-muted"
      >
        {prompt}
      </label>

      <div className="flex min-h-[64px] items-center gap-3 rounded-[10px] border border-border-strong bg-surface p-2 pl-3">
        {challenge?.svg ? (
          // The picture is drawn by our own server from five numbers.
          <div
            className="min-w-0 flex-1 text-text [&_svg]:h-12 [&_svg]:w-auto [&_svg]:max-w-full"
            dangerouslySetInnerHTML={{ __html: challenge.svg }}
          />
        ) : (
          <div className="flex-1 text-sm text-text-faint">
            {failed ? (
              <button type="button" onClick={load} className="link">
                Try again
              </button>
            ) : null}
          </div>
        )}
        <input
          id="captcha-answer"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          maxLength={2}
          required
          disabled={!challenge}
          value={answer}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "");
            setAnswer(next);
            if (challenge) onChange({ token: challenge.token, answer: next });
          }}
          className="h-12 w-16 shrink-0 rounded-lg border border-border-strong bg-bg text-center text-lg tabular-nums text-text outline-none transition-colors duration-150 ease-beam focus:border-accent-strong disabled:opacity-50"
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-5 text-text-faint">
        <button
          type="button"
          onClick={() => setRound((r) => r + 1)}
          className="inline-flex items-center gap-1 transition-colors duration-150 ease-beam hover:text-text-muted"
        >
          <RefreshIcon className="h-3.5 w-3.5" />
          {kind === "ring" ? "New numbers" : "New question"}
        </button>
        <button
          type="button"
          onClick={() => setKind(kind === "ring" ? "sum" : "ring")}
          className="transition-colors duration-150 ease-beam hover:text-text-muted"
        >
          {kind === "ring"
            ? "Can't see it? Get a question instead"
            : "Show the picture instead"}
        </button>
      </div>
    </div>
  );
}
