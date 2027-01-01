"use client";

import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type ApiFailure, callApi } from "@/data/api";
import { queries } from "@/data/queries";
import { closeDialog, openDialog, useUi } from "@/state/ui";
import { Button } from "@/ui/button";
import { showDate } from "@/ui/dates";
import { Dialog } from "@/ui/dialog";
import { TextareaField } from "@/ui/field";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";
import { EmptyState, SendFailed } from "@/ui/states";
import { RETRYABLE } from "@/ui/use-api-form";

export function Requests() {
  const t = useTranslations("profile");
  const client = useQueryClient();
  const { requests } = useSuspenseQuery(queries.requests).data;
  const refusing = useUi(({ dialog }) => (dialog?.name === "refuse" ? dialog.requestId : null));
  const [answer, setAnswer] = useState("");
  const close = () => {
    closeDialog();
    setAnswer("");
  };
  const { mutate: decide, variables: decision, error } = useMutation<unknown, ApiFailure, { id: number; approve: boolean }>({
    mutationFn: (decision) => callApi("/api/admin/birth-requests", { body: { ...decision, answer } }),
    onSuccess: close,
    onError: async ({ code }) => {
      if (code !== "conflict") return;
      // Another admin was faster: the list shows it.
      close();
      await client.invalidateQueries();
    },
  });
  const problem = error?.fields.answer && t(`errors.${error.fields.answer}`);
  const failed = error && RETRYABLE.has(error.code) && <SendFailed code={error.code} onRetry={() => decide(decision!)} />;

  return (
    <>
      {error?.code === "conflict" && <p role="status">{t("decidedAlready")}</p>}
      {refusing === null && failed}
      {requests.length === 0 && <EmptyState icon="check" title={t("noRequests")} />}
      <ul>
        {requests.map((request) => (
          <li key={request.id} className={styles.request}>
            <b>
              {request.firstName} {request.lastName}
            </b>
            <p>
              {showDate(request.oldDate)} → {showDate(request.newDate)}
            </p>
            <p className="muted">{request.reason}</p>
            <div className={styles.actions}>
              <Button small onClick={() => decide({ id: request.id, approve: true })}>
                <Icon name="check" size={20} />
                {t("allow")}
              </Button>
              <Button small look="outline" onClick={() => openDialog({ name: "refuse", requestId: request.id })}>
                {t("refuse")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={refusing !== null} title={t("refuseTitle")}>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (refusing !== null) decide({ id: refusing, approve: false });
          }}
          style={{ display: "grid", gap: 14 }}
        >
          <TextareaField label={t("refuseReason")} maxLength={500} value={answer} error={problem || undefined} onChange={(event) => setAnswer(event.target.value)} />
          {failed}
          <Button type="submit" look="danger">
            {t("refuse")}
          </Button>
        </form>
      </Dialog>
    </>
  );
}
