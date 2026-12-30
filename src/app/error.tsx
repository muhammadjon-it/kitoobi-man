"use client";

import { ErrorState } from "@/ui/states";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main style={{ padding: 20 }}>
      <ErrorState onRetry={retry} />
    </main>
  );
}
