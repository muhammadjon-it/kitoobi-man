"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { newClient } from "./queries";

/** Keeps what the screens have read from the server (ADR-0015). */
export function DataProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => newClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
