"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "@/ui/api";
import { Button } from "@/ui/button";
import { showDate } from "@/ui/dates";
import { Dialog } from "@/ui/dialog";
import { TextareaField } from "@/ui/field";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";
import { EmptyState, SendFailed } from "@/ui/states";

type Request = { id: number; firstName: string; lastName: string; oldDate: string; newDate: string; reason: string };

export function Requests({ requests }: { requests: Request[] }) {
  const t = useTranslations("profile");
  const router = useRouter();
  const [refusing, setRefusing] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");
  const [retry, setRetry] = useState<(() => void) | null>(null);

  async function decide(id: number, approve: boolean) {
    setRetry(null);
    setProblem("");
    setNotice("");
    const result = await callApi("/api/admin/birth-requests", { body: { id, approve, answer } });
    if (!result.ok && result.error.code === "validation") return setProblem(t(`errors.${result.error.fields?.answer ?? "required"}`));
    if (!result.ok && result.error.code !== "conflict") return setRetry(() => () => void decide(id, approve));
    if (!result.ok) setNotice(t("decidedAlready"));
    setRefusing(null);
    setAnswer("");
    router.refresh();
  }

  return (
    <>
      {notice && <p role="status">{notice}</p>}
      {retry && refusing === null && <SendFailed onRetry={retry} />}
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
              <Button small onClick={() => void decide(request.id, true)}>
                <Icon name="check" size={20} />
                {t("allow")}
              </Button>
              <Button small look="outline" onClick={() => setRefusing(request.id)}>
                {t("refuse")}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={refusing !== null} title={t("refuseTitle")} onClose={() => setRefusing(null)}>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (refusing !== null) void decide(refusing, false);
          }}
          style={{ display: "grid", gap: 14 }}
        >
          <TextareaField label={t("refuseReason")} maxLength={500} value={answer} error={problem || undefined} onChange={(event) => setAnswer(event.target.value)} />
          {retry && <SendFailed onRetry={retry} />}
          <Button type="submit" look="danger">
            {t("refuse")}
          </Button>
        </form>
      </Dialog>
    </>
  );
}
