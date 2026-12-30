"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/ui/button";
import { Field } from "@/ui/field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

const column = { display: "grid", gap: 18 } as const;
const red = { color: "var(--danger)" } as const;

function NewPassword({ login, token, onAgain }: { login: string; token: string; onAgain: () => void }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const form = useApiForm<Record<string, string>>({
    url: "/api/auth/recover/confirm",
    initial: { login, token, code: "", password: "" },
    secret: ["password"],
    onSuccess: () => {
      router.push("/");
      router.refresh();
    },
  });
  const password = form.fieldError("password");

  return (
    <form onSubmit={form.submit} noValidate style={column}>
      {!token && <Field label={t("code")} inputMode="numeric" autoComplete="one-time-code" {...form.field("code")} />}
      <Field label={t("newPassword")} type="password" autoComplete="new-password" hint={t("passwordHint")} error={password ? t(`errors.${password}`) : undefined} {...form.field("password")} />
      {form.fieldError("code") && (
        <>
          <p role="alert" style={red}>
            {t("wrongCode")}
          </p>
          <Button look="outline" onClick={onAgain}>
            {t("again")}
          </Button>
        </>
      )}
      {form.failed && <SendFailed onRetry={form.retry} />}
      <Button type="submit" disabled={form.pending}>
        {t("save")}
      </Button>
    </form>
  );
}

export function RecoverForm({ token }: { token: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [sent, setSent] = useState<"phone" | "email" | null>(null);
  const form = useApiForm<Record<string, string>, { kind: "phone" | "email" }>({
    url: "/api/auth/recover",
    initial: { login: "" },
    onSuccess: (data) => setSent(data.kind),
  });
  const problem = form.fieldError("login");

  return (
    <>
      <h1>{t("recover")}</h1>
      {token ? (
        <NewPassword login="" token={token} onAgain={() => router.replace("/recover")} />
      ) : sent ? (
        <>
          <p>{t(sent === "phone" ? "codeSent" : "linkSent")}</p>
          {sent === "phone" && <NewPassword login={form.values.login ?? ""} token="" onAgain={() => setSent(null)} />}
        </>
      ) : (
        <form onSubmit={form.submit} noValidate style={column}>
          <Field label={t("login")} autoComplete="username" hint={t("recoverHint")} error={problem ? t(`errors.${problem}`) : undefined} {...form.field("login")} />
          {form.error?.code === "limit" && (
            <p role="alert" style={red}>
              {t("dayLimit")}
            </p>
          )}
          {form.failed && <SendFailed onRetry={form.retry} />}
          <Button type="submit" disabled={form.pending}>
            {t("send")}
          </Button>
        </form>
      )}
      <p>
        <Link href="/login" data-link>
          {t("signIn")}
        </Link>
      </p>
    </>
  );
}
