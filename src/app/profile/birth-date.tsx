"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { Me } from "@/data/answers";
import { type ApiFailure, callApi } from "@/data/api";
import { Button } from "@/ui/button";
import { showDate } from "@/ui/dates";
import { Field, TextareaField } from "@/ui/field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

function AskForm() {
  const t = useTranslations("profile");
  const form = useApiForm({ url: "/api/me/birth-date", initial: { birthDate: "", reason: "" } });
  const problem = (name: "birthDate" | "reason") => {
    const code = form.fieldError(name);
    return code ? t(`errors.${code}`) : undefined;
  };
  return (
    <form {...form.form} style={{ display: "grid", gap: 14, justifyItems: "stretch" }}>
      <p className="muted">{t("askHint")}</p>
      <Field label={t("rightDate")} type="date" error={problem("birthDate")} {...form.field("birthDate")} />
      <TextareaField label={t("reason")} maxLength={500} error={problem("reason")} {...form.field("reason")} />
      {form.error?.code === "conflict" && <p role="alert">{t("alreadyAsked")}</p>}
      {form.failed && <SendFailed code={form.error?.code} onRetry={form.retry} />}
      <Button type="submit" disabled={form.pending} style={{ justifySelf: "start" }}>
        {t("send")}
      </Button>
    </form>
  );
}

export function BirthDate({ request }: Pick<Me, "request">) {
  const t = useTranslations("profile");
  const client = useQueryClient();
  const apply = useMutation<unknown, ApiFailure>({
    mutationFn: () => callApi("/api/me/birth-date/apply", { body: {} }),
    // "Conflict" means it is already set, for example in another window: then the page shows it.
    onError: (error) => error.code === "conflict" && client.invalidateQueries(),
  });

  if (request?.status === "pending") return <p role="status">{t("pending", { date: showDate(request.newDate) })}</p>;
  if (request?.status === "approved") {
    return (
      <>
        <p role="status">{t("approved", { date: showDate(request.newDate) })}</p>
        {apply.error && apply.error.code !== "conflict" && <SendFailed code={apply.error.code} onRetry={() => apply.mutate()} />}
        <Button onClick={() => apply.mutate()} style={{ alignSelf: "start" }}>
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
