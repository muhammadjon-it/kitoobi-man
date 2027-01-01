import { useSyncExternalStore } from "react";

// The width at which the whole site changes to its phone look; a large phone held sideways is wide, but low.
const WIDE = "(min-width: 901px) and (min-height: 500px)";

const listen = (changed: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

/** Two pages on a computer, one on a phone (003-AC1). */
export const useTwoPages = (): boolean => useSyncExternalStore(listen, () => window.matchMedia(WIDE).matches, () => false);
