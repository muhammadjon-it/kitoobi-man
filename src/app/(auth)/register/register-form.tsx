"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button, ButtonLink } from "@/ui/button";
import { Field, SelectField } from "@/ui/field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

export function RegisterForm() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const router = useRouter();
  const [underAge, setUnderAge] = useState(false);
  const form = useApiForm<Record<string, string>, { underAge: boolean }>({
    url: "/api/auth/register",
    initial: { firstName: "", lastName: "", birthDate: "", login: "", password: "", lang: locale },
    secret: ["password"],
    onSuccess: (data) => {
      if (data.underAge) return setUnderAge(true);
      router.push("/");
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
        <ButtonLink href="/">{t("continue")}</ButtonLink>
      </>
    );
  }

  return (
    <>
      <h1>{t("register")}</h1>
      <form onSubmit={form.submit} noValidate style={{ display: "grid", gap: 18 }}>
        <Field label={t("firstName")} autoComplete="given-name" error={problem("firstName")} {...form.field("firstName")} />
        <Field label={t("lastName")} autoComplete="family-name" error={problem("lastName")} {...form.field("lastName")} />
        <Field label={t("birthDate")} type="date" hint={t("birthDateHint")} error={problem("birthDate")} {...form.field("birthDate")} />
        <Field label={t("login")} autoComplete="username" error={problem("login")} {...form.field("login")} />
        {form.fieldError("login") === "taken" && (
          <p>
            <Link href="/login" data-link>
              {t("signIn")}
            </Link>
            {" · "}
            <Link href="/recover" data-link>
              {t("recover")}
            </Link>
          </p>
        )}
        <Field label={t("password")} type="password" autoComplete="new-password" hint={t("passwordHint")} error={problem("password")} {...form.field("password")} />
        <SelectField label={t("siteLanguage")} {...form.field("lang")}>
          <option value="tg">Тоҷикӣ</option>
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </SelectField>
        {form.failed && <SendFailed onRetry={form.retry} />}
        <Button type="submit" disabled={form.pending}>
          {t("create")}
        </Button>
        <p>
          {t("haveAccount")}{" "}
          <Link href="/login" data-link>
            {t("enter")}
          </Link>
        </p>
      </form>
    </>
  );
}
