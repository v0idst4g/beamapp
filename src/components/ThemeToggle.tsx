"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@/components/icons";

const THEME_EVENT = "beam:theme";

function isPaper(): boolean {
  return document.documentElement.classList.contains("paper");
}

/**
 * Switch between night (the default) and paper. The choice is kept in this
 * browser's local storage; a small script in the root layout applies it
 * before the first paint. The class on <html> is the source of truth, so
 * every switch on the page stays in step with it.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [paper, setPaper] = useState(false);

  useEffect(() => {
    const sync = () => setPaper(isPaper());
    sync();
    window.addEventListener(THEME_EVENT, sync);
    return () => window.removeEventListener(THEME_EVENT, sync);
  }, []);

  function toggle() {
    const next = !isPaper();
    document.documentElement.classList.toggle("paper", next);
    try {
      localStorage.setItem("beam_theme", next ? "paper" : "night");
    } catch {
      /* the switch still works for this visit */
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={paper ? "Switch to the night theme" : "Switch to the paper theme"}
      title={paper ? "Night theme" : "Paper theme"}
      className={`flex h-8 w-8 items-center justify-center rounded-lg text-text-faint transition-colors duration-150 ease-beam hover:bg-surface hover:text-text ${className}`}
    >
      {paper ? (
        <MoonIcon className="h-[18px] w-[18px]" />
      ) : (
        <SunIcon className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}
