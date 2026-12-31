"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "./api";
import button from "./button.module.css";
import { Icon } from "./icon";
import styles from "./owner.module.css";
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

  const action = t(state.pages === undefined ? "chooseFile" : "otherFile");
  return (
    <div className={styles.choose}>
      {state.sending ? (
        <p role="status">{t("sending")}</p>
      ) : state.pages !== undefined ? (
        <p role="status">
          <b>{t("uploaded", { pages: state.pages })}</b>
        </p>
      ) : (
        <b>{t("file")}</b>
      )}
      <label className={`${button.button} ${button.outline} ${button.small}`}>
        <Icon name="file" size={20} />
        {action}
        <input
          type="file"
          aria-label={`${t("file")}: ${action}`}
          accept="application/pdf"
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void send(chosen);
            // The same file can be chosen again after a failure.
            event.target.value = "";
          }}
        />
      </label>
      {state.problem && (
        <p role="alert" className={styles.problem}>
          {state.problem}
        </p>
      )}
      {failed && file && <SendFailed onRetry={() => void send(file)} />}
    </div>
  );
}
