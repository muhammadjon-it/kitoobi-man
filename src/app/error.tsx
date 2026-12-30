"use client";

import { ErrorState } from "@/ui/states";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main style={{ padding: 20 }}>
      <ErrorState onRetry={reset} />
    </main>
  );
}
