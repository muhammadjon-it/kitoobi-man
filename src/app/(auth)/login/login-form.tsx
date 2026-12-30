"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/ui/button";
import { Field } from "@/ui/field";
import { SendFailed } from "@/ui/states";
import { useApiForm } from "@/ui/use-api-form";

export function LoginForm({ next }: { next: string }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const form = useApiForm<Record<string, string>, { next: string }>({
    url: "/api/auth/login",
    initial: { login: "", password: "", next },
    secret: ["password"],
    onSuccess: (data) => {
      router.push(data.next);
      router.refresh();
    },
  });
  const until = form.error?.code === "locked" ? new Date(String(form.error.until)) : null;

  return (
    <>
      <h1>{t("signInTitle")}</h1>
      <form onSubmit={form.submit} noValidate style={{ display: "grid", gap: 18 }}>
        <Field label={t("login")} autoComplete="username" {...form.field("login")} />
        <Field label={t("password")} type="password" autoComplete="current-password" {...form.field("password")} />
        {form.error?.code === "auth_required" && <p role="alert" style={{ color: "var(--danger)" }}>{t("wrongLogin")}</p>}
        {until && (
          <p role="alert" style={{ color: "var(--danger)" }}>
            {t("locked", { time: until.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dushanbe" }) })}
          </p>
        )}
        {form.failed && <SendFailed onRetry={form.retry} />}
        <Button type="submit" disabled={form.pending}>
          {t("signIn")}
        </Button>
        <p>
          <Link href="/register" data-link>
            {t("noAccount")}
          </Link>
        </p>
        <p>
          <Link href="/recover" data-link>
            {t("forgot")}
          </Link>
        </p>
      </form>
    </>
  );
}
