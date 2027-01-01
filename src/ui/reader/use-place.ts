import { useEffect, useEffectEvent, useRef } from "react";
import type { View } from "./pager";

const PAUSE = 300;
const AGAIN = 10_000;

/** Sends the place a moment after each turn, and at once when the page is left. Without a connection it keeps trying (003-AC20). */
export function usePlace(bookId: number, version: number, { page, through }: View): void {
  const unsent = useRef<{ page: number; through: number; at: number } | null>(null);

  const send = useEffectEvent(async () => {
    const place = unsent.current;
    if (!place) return;
    unsent.current = null;
    const body = JSON.stringify({ version, page: place.page, through: place.through, secondsAgo: Math.max(0, (Date.now() - place.at) / 1000) });
    // `keepalive` lets the request finish after the page is closed.
    const answer = await fetch(`/api/books/${bookId}/position`, { method: "PUT", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => null);
    // A refusal will not change; a lost connection or a stopped server will. A newer place is more important.
    if (!answer || answer.status >= 500) unsent.current ??= place;
  });

  useEffect(() => {
    unsent.current = { page, through, at: Date.now() };
    const timer = setTimeout(() => void send(), PAUSE);
    return () => clearTimeout(timer);
  }, [page, through]);

  useEffect(() => {
    const now = () => void send();
    const hidden = () => document.visibilityState === "hidden" && now();
    const again = setInterval(now, AGAIN);
    window.addEventListener("online", now);
    window.addEventListener("pagehide", now);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(again);
      window.removeEventListener("online", now);
      window.removeEventListener("pagehide", now);
      document.removeEventListener("visibilitychange", hidden);
      now();
    };
  }, []);
}
