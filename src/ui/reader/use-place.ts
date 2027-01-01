import { useEffect, useEffectEvent, useRef } from "react";
import { now } from "@/shared/clock";
import type { View } from "./pager";

const PAUSE = 300;
const AGAIN = 10_000;

/** Sends the place a moment after each turn, and at once when the page is left. Without a connection it keeps trying (003-AC20). */
export function usePlace(bookId: number, version: number, { page, through }: View): void {
  const newest = useRef<{ page: number; through: number; at: number } | null>(null);
  const unsent = useRef(false);
  const underWay = useRef<AbortController | null>(null);

  /** One after another: a slow request must not overtake a newer one. Leaving the page does not wait, it stops the older request. */
  const send = useEffectEvent(async (leaving = false) => {
    if (underWay.current && !(leaving && unsent.current)) return;
    underWay.current?.abort();
    const mine = (underWay.current = new AbortController());
    while (unsent.current && underWay.current === mine) {
      unsent.current = false;
      const { at, ...place } = newest.current!;
      const body = JSON.stringify({ version, ...place, secondsAgo: Math.max(0, (now().getTime() - at) / 1000) });
      // `keepalive` lets the request finish after the page is closed.
      const answer = await fetch(`/api/books/${bookId}/position`, { method: "PUT", headers: { "content-type": "application/json" }, body, keepalive: true, signal: mine.signal }).catch(() => null);
      // A refusal will not change; a lost connection or a stopped server will.
      if (underWay.current === mine && (!answer || answer.status >= 500)) {
        unsent.current = true;
        break;
      }
    }
    if (underWay.current === mine) underWay.current = null;
  });

  useEffect(() => {
    newest.current = { page, through, at: now().getTime() };
    unsent.current = true;
    const timer = setTimeout(() => void send(), PAUSE);
    return () => clearTimeout(timer);
  }, [page, through]);

  useEffect(() => {
    const again = () => void send();
    const leave = () => void send(true);
    const hidden = () => document.visibilityState === "hidden" && leave();
    const timer = setInterval(again, AGAIN);
    window.addEventListener("online", again);
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", again);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
      leave();
    };
  }, []);
}
