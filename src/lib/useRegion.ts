"use client";

import { useEffect, useState } from "react";
import { DEFAULT_REGION, type RegionId } from "./pricing";

/**
 * Which price sheet to show. Starts on the default (so server and client
 * render the same thing), then switches to Canada for a Canadian browser
 * locale. Nothing is stored; the visitor can always switch by hand.
 */
export function useRegion(initial?: RegionId | null) {
  const [region, setRegion] = useState<RegionId>(initial ?? DEFAULT_REGION);

  useEffect(() => {
    if (initial) return;
    if (/-CA$/i.test(navigator.language)) setRegion("CAD");
  }, [initial]);

  return [region, setRegion] as const;
}
