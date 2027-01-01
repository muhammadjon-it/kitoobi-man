import { type PointerEvent, type RefObject, useEffect, useEffectEvent, useRef } from "react";

const SWIPE = 50;
const STILL = 10;
/** The outer parts of the page that turn it when touched. */
const EDGE = 0.25;

type Turn = { back: () => void; forward: () => void; zoomed: boolean; stage: RefObject<HTMLDivElement | null> };

/** Turning by arrow keys, by a swipe and by the edge of the page (003-AC2). An enlarged page is moved instead (003-AC6). */
export function useTurning({ back, forward, zoomed, stage }: Turn) {
  const from = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest("input, textarea")) return;
    if (event.key === "ArrowLeft") back();
    else if (event.key === "ArrowRight") forward();
    else return;
    // The browser would also scroll the page or choose another chapter.
    event.preventDefault();
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return {
    onPointerDown({ clientX, clientY, target, isPrimary, button }: PointerEvent) {
      const onButton = target instanceof Element && target.closest("button");
      if (!isPrimary || button !== 0 || onButton) return void (from.current = null);
      from.current = { x: clientX, y: clientY, left: stage.current?.scrollLeft ?? 0, top: stage.current?.scrollTop ?? 0 };
    },
    onPointerMove({ clientX, clientY, pointerType, buttons }: PointerEvent) {
      // The button was let go outside the page.
      if (buttons === 0) from.current = null;
      // A finger moves the page by itself; a mouse has to drag it.
      if (!zoomed || pointerType === "touch" || !from.current) return;
      stage.current?.scrollTo(from.current.left - (clientX - from.current.x), from.current.top - (clientY - from.current.y));
    },
    onPointerUp({ clientX, clientY, currentTarget }: PointerEvent) {
      const start = from.current;
      from.current = null;
      if (!start || zoomed) return;
      const [dx, dy] = [clientX - start.x, clientY - start.y];
      if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? forward() : back();
      if (Math.abs(dx) > STILL || Math.abs(dy) > STILL) return;
      // The edge of the pages themselves, which may be narrower than the place around them.
      const { left, width } = currentTarget.firstElementChild!.getBoundingClientRect();
      const at = (clientX - left) / width;
      if (at < EDGE) back();
      else if (at > 1 - EDGE) forward();
    },
    onPointerCancel() {
      from.current = null;
    },
  };
}
