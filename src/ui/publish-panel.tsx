"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "./api";
import { Button } from "./button";
import { SendFailed } from "./states";

/** Puts the book into the catalogue or takes it out; says what is still missing (AC37–AC39). */
export function PublishPanel({ bookId, status, hasPermission }: { bookId: number; status: "draft" | "published" | "hidden"; hasPermission: boolean }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [permission, setPermission] = useState(hasPermission);
  const [missing, setMissing] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const action = status === "published" ? "hide" : "publish";

  async function send() {
    setPending(true);
    setFailed(false);
    setMissing([]);
    const result = await callApi(`/api/owner/books/${bookId}/${action}`, { body: { permission } });
    setPending(false);
    if (!result.ok && result.error.code === "validation") return setMissing(Object.keys(result.error.fields ?? {}));
    if (!result.ok && result.error.code !== "conflict") return setFailed(true);
    router.refresh();
  }

  return (
    <section aria-label={t("publishing")} style={{ display: "grid", gap: 12, justifyItems: "start", maxWidth: 640 }}>
      <h2>{t("publishing")}</h2>
      {action === "publish" && (
        <label style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 44, fontWeight: 600 }}>
          <input type="checkbox" checked={permission} onChange={(event) => setPermission(event.target.checked)} style={{ width: 22, height: 22, flex: "none", accentColor: "var(--blue)" }} />
          {t("permission")}
        </label>
      )}
      {missing.length > 0 && (
        <ul role="alert" style={{ color: "var(--danger)" }}>
          {missing.map((name) => (
            <li key={name}>{t(`publishErrors.${name}`)}</li>
          ))}
        </ul>
      )}
      {failed && <SendFailed onRetry={() => void send()} />}
      <Button look={action === "hide" ? "outline" : "primary"} disabled={pending} onClick={() => void send()}>
        {t(action)}
      </Button>
    </section>
  );
}
