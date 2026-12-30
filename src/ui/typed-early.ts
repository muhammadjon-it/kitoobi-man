"use client";

import { useEffect, useEffectEvent, useRef } from "react";

/**
 * On a slow connection a person types while the scripts are still on their way, and React does not hear of it:
 * the field shows the text, the state is empty, and the next change wipes it. This hands over what the named
 * fields hold at the moment the page becomes ready. Put the returned ref on the element around the fields.
 */
export function useTypedEarly<E extends HTMLElement>(take: (typed: Record<string, string>) => void) {
  const box = useRef<E>(null);
  const hand = useEffectEvent(take);
  useEffect(() => {
    const fields = box.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[name]") ?? [];
    if (fields.length > 0) hand(Object.fromEntries([...fields].map((field) => [field.name, field.value])));
  }, []);
  return box;
}

/** Where `typed` differs from `known`, or null. */
export function changedBy(typed: Record<string, string>, known: Record<string, string>): Record<string, string> | null {
  const changed = Object.entries(typed).filter(([name, value]) => name in known && known[name] !== value);
  return changed.length > 0 ? Object.fromEntries(changed) : null;
}
