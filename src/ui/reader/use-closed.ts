import { useEffect } from "react";
import { ApiFailure } from "@/data/api";

const CLOSED = ["auth_required", "forbidden", "not_found", "conflict"];

/** Signed out, closed or replaced by a new version meanwhile: the page opens anew, and the server knows what to say. */
export function useReloadWhenClosed(error: unknown): boolean {
  const closed = error instanceof ApiFailure && CLOSED.includes(error.code);
  useEffect(() => {
    if (closed) window.location.reload();
  }, [closed]);
  return closed;
}
