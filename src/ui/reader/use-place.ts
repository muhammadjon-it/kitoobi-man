import { useEffect, useEffectEvent, useRef } from "react";
import type { View } from "./pager";

const PAUSE = 300;
const AGAIN = 10_000;

/** Sends the place a moment after each turn, and at once when the page is left. Without a connection it keeps trying (003-AC20). */
export function usePlace(bookId: number, version: number, { page, through }: View): void {
  const unsent = useRef<{ page: number; through: number; at: number } | null>(null);
  const underWay = useRef(false);

  /** One after another: a slow request must not overtake a newer one. Only leaving the page does not wait. */
  const send = useEffectEvent(async (leaving = false) => {
    if (underWay.current && !leaving) return;
    underWay.current = true;
    for (let place; (place = unsent.current); ) {
      unsent.current = null;
      const body = JSON.stringify({ version, page: place.page, through: place.through, secondsAgo: Math.max(0, (Date.now() - place.at) / 1000) });
      // `keepalive` lets the request finish after the page is closed.
      const answer = await fetch(`/api/books/${bookId}/position`, { method: "PUT", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => null);
      // A refusal will not change; a lost connection or a stopped server will. A newer place is more important.
      if (!answer || answer.status >= 500) {
        unsent.current ??= place;
        break;
      }
    }
    underWay.current = false;
  });

  useEffect(() => {
    unsent.current = { page, through, at: Date.now() };
    const timer = setTimeout(() => void send(), PAUSE);
    return () => clearTimeout(timer);
  }, [page, through]);

  useEffect(() => {
    const now = () => void send();
    const leave = () => void send(true);
    const hidden = () => document.visibilityState === "hidden" && leave();
    const again = setInterval(now, AGAIN);
    window.addEventListener("online", now);
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(again);
      window.removeEventListener("online", now);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
      leave();
    };
  }, []);
}
