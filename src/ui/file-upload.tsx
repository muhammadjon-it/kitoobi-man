"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { FileLimit, Uploaded } from "@/data/answers";
import { ApiFailure, callApi } from "@/data/api";
import { setUpload, useClearedOnLeave, useUi } from "@/state/ui";
import button from "./button.module.css";
import { Icon } from "./icon";
import styles from "./owner.module.css";
import { SendFailed } from "./states";

/** Sends the chosen PDF at once, so the typed data of the book is never lost with it (001-AC33). */
export function FileUpload() {
  const t = useTranslations("owner");
  const upload = useUi((state) => state.upload);
  useClearedOnLeave("upload");
  const { mutate: send, variables: file, error, isPending } = useMutation<Uploaded, ApiFailure, File>({
    mutationFn: async (chosen) => {
      const { maxMb } = await callApi<FileLimit>("/api/owner/books/file");
      if (chosen.size > maxMb * 1024 * 1024) throw new ApiFailure("validation", { file: "tooLarge" }, { maxMb });
      return callApi("/api/owner/books/file", { body: chosen });
    },
    onMutate: () => setUpload(null),
    onSuccess: setUpload,
  });
  const reason = error?.fields.file;
  const action = t(upload ? "otherFile" : "chooseFile");

  return (
    <div className={styles.choose}>
      {isPending ? (
        <p role="status">{t("sending")}</p>
      ) : upload ? (
        <p role="status">
          <b>{t("uploaded", { pages: upload.pages })}</b>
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
            if (chosen) send(chosen);
            // The same file can be chosen again after a failure.
            event.target.value = "";
          }}
        />
      </label>
      {reason && (
        <p role="alert" className={styles.problem}>
          {t(`fileErrors.${reason}`, { mb: Number(error.extra.maxMb ?? 0) })}
        </p>
      )}
      {error && !reason && file && <SendFailed code={error.code} onRetry={() => send(file)} />}
    </div>
  );
}
