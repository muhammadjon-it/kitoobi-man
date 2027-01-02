"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { withNext } from "@/shared/safe-next";
import { Button, ButtonLink } from "@/ui/button";
import { Field } from "@/ui/field";
import { PasswordField } from "@/ui/password-field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

/** On its own page, or in the window of the main page, which has a title and tabs of its own. */
export function LoginForm({ next, inWindow = false }: { next: string; inWindow?: boolean }) {
  const t = useTranslations("auth");
  const form = useApiForm<Record<string, string>, { next: string }>({
    url: "/api/auth/login",
    initial: { login: "", password: "", next },
    secret: ["password"],
    // A fresh page, so nothing that was read as a guest stays.
    onSuccess: (data) => window.location.assign(data.next),
  });
  const until = form.error?.code === "locked" ? new Date(String(form.error.extra.until)) : null;

  return (
    <>
      {!inWindow && <h1>{t("signInTitle")}</h1>}
      <form {...form.form}>
        <Field label={t("loginFull")} autoComplete="username" {...form.field("login")} />
        <PasswordField label={t("password")} autoComplete="current-password" {...form.field("password")} />
        {form.error?.code === "auth_required" && <p role="alert" style={{ color: "var(--danger)" }}>{t("wrongLogin")}</p>}
        {until && (
          <p role="alert" style={{ color: "var(--danger)" }}>
            {t("locked", { time: until.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dushanbe" }) })}
          </p>
        )}
        {form.failed && <SendFailed code={form.error?.code} onRetry={form.retry} />}
        <Button type="submit" disabled={form.pending}>
          {t("signIn")}
        </Button>
        {!inWindow && (
          <ButtonLink href={withNext("/register", next)} look="outline">
            {t("noAccount")}
          </ButtonLink>
        )}
        <p>
          <Link href={withNext("/recover", next)} data-link>
            {t("forgot")}
          </Link>
        </p>
      </form>
    </>
  );
}
