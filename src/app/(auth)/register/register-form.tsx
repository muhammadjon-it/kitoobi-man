"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { withNext } from "@/shared/safe-next";
import { Button, ButtonLink } from "@/ui/button";
import { Field, SelectField } from "@/ui/field";
import { PasswordField } from "@/ui/password-field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";
import fields from "@/ui/field.module.css";

/** What the window of the main page does instead of the page: it has a title, tabs and a message of its own. */
type InWindow = { toSignIn: () => void; onUnderAge: (after: string) => void };

export function RegisterForm({ next, inWindow }: { next: string; inWindow?: InWindow }) {
  // A new account is a reader's: a page of the owner or the admin would only refuse it.
  const after = /^\/(owner|admin)(\/|$)/.test(next) || next === "/" ? "/catalog" : next;
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [underAge, setUnderAge] = useState(false);
  const form = useApiForm<Record<string, string>, { underAge: boolean }>({
    url: "/api/auth/register",
    initial: { firstName: "", lastName: "", birthDate: "", login: "", password: "", lang: locale },
    secret: ["password"],
    onSuccess: (data) => {
      if (!data.underAge) return window.location.assign(after);
      if (inWindow) return inWindow.onUnderAge(after);
      setUnderAge(true);
      // Reads the page again in the chosen language.
      router.refresh();
    },
  });
  const problem = (name: string) => {
    const code = form.fieldError(name);
    return code ? t(`errors.${code}`) : undefined;
  };

  if (underAge) {
    return (
      <>
        <h1>{t("underAgeTitle")}</h1>
        <p>{t("underAge")}</p>
        <ButtonLink href={after}>{t("continue")}</ButtonLink>
      </>
    );
  }

  return (
    <>
      {!inWindow && <h1>{t("register")}</h1>}
      <form {...form.form}>
        <div className={fields.pair}>
          <Field label={t("firstName")} autoComplete="given-name" error={problem("firstName")} {...form.field("firstName")} />
          <Field label={t("lastName")} autoComplete="family-name" error={problem("lastName")} {...form.field("lastName")} />
        </div>
        <Field label={t("birthDate")} type="date" hint={t("birthDateHint")} error={problem("birthDate")} {...form.field("birthDate")} />
        <Field label={t("login")} autoComplete="username" error={problem("login")} {...form.field("login")} />
        {form.fieldError("login") === "taken" && (
          <p>
            {inWindow ? (
              <button type="button" data-link onClick={inWindow.toSignIn}>
                {t("signIn")}
              </button>
            ) : (
              <Link href={withNext("/login", next)} data-link>
                {t("signIn")}
              </Link>
            )}
            {" · "}
            <Link href={withNext("/recover", next)} data-link>
              {t("recover")}
            </Link>
          </p>
        )}
        <PasswordField label={t("password")} autoComplete="new-password" hint={t("passwordHint")} error={problem("password")} {...form.field("password")} />
        <SelectField label={t("siteLanguage")} {...form.field("lang")}>
          <option value="tg">Тоҷикӣ</option>
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </SelectField>
        {form.failed && <SendFailed code={form.error?.code} onRetry={form.retry} />}
        <Button type="submit" disabled={form.pending}>
          {t("create")}
        </Button>
        {!inWindow && (
          <p style={{ textAlign: "center" }}>
            {t("haveAccount")}{" "}
            <Link href={withNext("/login", next)} data-link>
              {t("enter")}
            </Link>
          </p>
        )}
      </form>
    </>
  );
}
