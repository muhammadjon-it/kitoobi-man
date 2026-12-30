"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "./api";
import { SendFailed } from "./states";

export type Uploaded = { uploadId: string; pages: number };

/** Sends the chosen PDF at once, so the typed data of the book is never lost with it (AC33). */
export function FileUpload({ onUploaded }: { onUploaded: (upload: Uploaded | null) => void }) {
  const t = useTranslations("owner");
  const [state, setState] = useState<{ pages?: number; problem?: string; sending?: boolean }>({});
  const [file, setFile] = useState<File | null>(null);
  const [failed, setFailed] = useState(false);

  async function send(chosen: File) {
    setFile(chosen);
    setFailed(false);
    setState({ sending: true });
    onUploaded(null);
    const result = await callApi<Uploaded>("/api/owner/books/file", { body: chosen });
    if (result.ok) {
      setState({ pages: result.data.pages });
      onUploaded(result.data);
      return;
    }
    const reason = result.error.fields?.file;
    setState({ problem: reason ? t(`fileErrors.${reason}`, { mb: Number(result.error.maxMb ?? 0) }) : undefined });
    if (!reason) setFailed(true);
  }

  return (
    <div style={{ display: "grid", gap: 8, marginBottom: 20, maxWidth: 560 }}>
      <label htmlFor="book-file">
        <b>{t("file")}</b>
      </label>
      <input
        id="book-file"
        type="file"
        accept="application/pdf"
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          if (chosen) void send(chosen);
          // The same file can be chosen again after a failure.
          event.target.value = "";
        }}
        style={{ maxWidth: "100%" }}
      />
      {state.sending && <p role="status">{t("sending")}</p>}
      {state.pages !== undefined && <p role="status">{t("uploaded", { pages: state.pages })}</p>}
      {state.problem && <p role="alert" style={{ color: "var(--danger)" }}>{state.problem}</p>}
      {failed && file && <SendFailed onRetry={() => void send(file)} />}
    </div>
  );
}
