"use client";

import { useEffect } from "react";

/** Prepares the page that is shown when there is no connection. The site works without it too. */
export function OfflineHelper() {
  useEffect(() => {
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
