"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "@/ui/api";
import { Button } from "@/ui/button";
import { showDate } from "@/ui/dates";
import { Field, TextareaField } from "@/ui/field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

type Request = { status: "pending" | "approved" | "rejected" | "applied"; newDate: string; answer: string | null } | null;

function AskForm() {
  const t = useTranslations("profile");
  const router = useRouter();
  const form = useApiForm({ url: "/api/me/birth-date", initial: { birthDate: "", reason: "" }, onSuccess: () => router.refresh() });
  const problem = (name: "birthDate" | "reason") => {
    const code = form.fieldError(name);
    return code ? t(`errors.${code}`) : undefined;
  };
  return (
    <form onSubmit={form.submit} noValidate style={{ display: "grid", gap: 14, justifyItems: "stretch" }}>
      <p className="muted">{t("askHint")}</p>
      <Field label={t("rightDate")} type="date" error={problem("birthDate")} {...form.field("birthDate")} />
      <TextareaField label={t("reason")} maxLength={500} error={problem("reason")} {...form.field("reason")} />
      {form.error?.code === "conflict" && <p role="alert">{t("alreadyAsked")}</p>}
      {form.failed && <SendFailed onRetry={form.retry} />}
      <Button type="submit" disabled={form.pending} style={{ justifySelf: "start" }}>
        {t("send")}
      </Button>
    </form>
  );
}

export function BirthDate({ request }: { request: Request }) {
  const t = useTranslations("profile");
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  async function apply() {
    setFailed(false);
    const result = await callApi("/api/me/birth-date/apply", { body: {} });
    // "Conflict" means it is already set, for example in another window: the page shows it.
    if (!result.ok && result.error.code !== "conflict") return setFailed(true);
    router.refresh();
  }

  if (request?.status === "pending") return <p role="status">{t("pending", { date: showDate(request.newDate) })}</p>;
  if (request?.status === "approved") {
    return (
      <>
        <p role="status">{t("approved", { date: showDate(request.newDate) })}</p>
        {failed && <SendFailed onRetry={() => void apply()} />}
        <Button onClick={() => void apply()} style={{ alignSelf: "start" }}>
          {t("setDate")}
        </Button>
      </>
    );
  }
  return (
    <>
      {request?.status === "rejected" && (
        <p role="status" style={{ overflowWrap: "anywhere" }}>
          {t("rejected")} <b>{request.answer}</b>
        </p>
      )}
      <AskForm />
    </>
  );
}
