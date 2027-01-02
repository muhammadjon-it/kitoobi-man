"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { withNext } from "@/shared/safe-next";
import { Button } from "@/ui/button";
import { Field } from "@/ui/field";
import { PasswordField } from "@/ui/password-field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

const red = { color: "var(--danger)" } as const;

function NewPassword({ login, token, next, onAgain }: { login: string; token: string; next: string; onAgain: () => void }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const form = useApiForm<Record<string, string>>({
    url: "/api/auth/recover/confirm",
    initial: { login, token, code: "", password: "" },
    secret: ["password"],
    onSuccess: () => {
      router.push(next);
      router.refresh();
    },
  });
  const password = form.fieldError("password");

  return (
    <form {...form.form}>
      {!token && <Field label={t("code")} inputMode="numeric" autoComplete="one-time-code" {...form.field("code")} />}
      <PasswordField label={t("newPassword")} autoComplete="new-password" hint={t("passwordHint")} error={password ? t(`errors.${password}`) : undefined} {...form.field("password")} />
      {form.fieldError("code") && (
        <p role="alert" style={red}>
          {t("wrongCode")}
        </p>
      )}
      {form.failed && <SendFailed code={form.error?.code} onRetry={form.retry} />}
      <Button type="submit" disabled={form.pending}>
        {t("saveAndEnter")}
      </Button>
      <Button look="outline" onClick={onAgain}>
        {t(token ? "againLink" : "again")}
      </Button>
    </form>
  );
}

export function RecoverForm({ token, next }: { token: string; next: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [sent, setSent] = useState<"phone" | "email" | null>(null);
  const form = useApiForm<Record<string, string>, { kind: "phone" | "email" }>({
    url: "/api/auth/recover",
    initial: { login: "", next },
    onSuccess: (data) => setSent(data.kind),
  });
  const problem = form.fieldError("login");

  return (
    <>
      <h1>{t(token || sent === "phone" ? "newPassword" : "recover")}</h1>
      {token ? (
        <NewPassword login="" token={token} next={next} onAgain={() => router.replace("/recover")} />
      ) : sent ? (
        <>
          <p>{t(sent === "phone" ? "codeSent" : "linkSent")}</p>
          {sent === "phone" && <NewPassword login={form.values.login ?? ""} token="" next={next} onAgain={() => setSent(null)} />}
        </>
      ) : (
        <form {...form.form}>
          <Field label={t("loginFull")} autoComplete="username" hint={t("recoverHint")} error={problem ? t(`errors.${problem}`) : undefined} {...form.field("login")} />
          {form.error?.code === "limit" && (
            <p role="alert" style={red}>
              {t("dayLimit")}
            </p>
          )}
          {form.failed && <SendFailed code={form.error?.code} onRetry={form.retry} />}
          <Button type="submit" disabled={form.pending}>
            {t("send")}
          </Button>
        </form>
      )}
      <p>
        <Link href={withNext("/login", next)} data-link>
          {t("signIn")}
        </Link>
      </p>
    </>
  );
}
