"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "@/ui/api";
import { Button } from "@/ui/button";
import { Field } from "@/ui/field";
import { SendFailed } from "@/ui/states";
import { useTypedEarly } from "@/ui/typed-early";

type Person = { id: number; firstName: string; lastName: string; phone: string | null; email: string | null };

export function Admins({ admins }: { admins: Person[] }) {
  const t = useTranslations("owner");
  const router = useRouter();
  const [login, setLogin] = useState("");
  const box = useTypedEarly<HTMLFormElement>((typed) => setLogin(typed.login ?? ""));
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState<(() => void) | null>(null);

  async function change(who: string, admin: boolean) {
    setMessage("");
    setFailed(null);
    const result = await callApi<{ firstName: string; lastName: string }>("/api/owner/admins", { body: { login: who, admin } });
    if (result.ok) {
      setMessage(t(admin ? "appointed" : "removed", { name: `${result.data.firstName} ${result.data.lastName}` }));
      setLogin("");
      router.refresh();
    } else if (result.error.code === "not_found") setMessage(t("personNotFound"));
    else if (result.error.code === "conflict") setMessage(t("isOwner"));
    else setFailed(() => () => void change(who, admin));
  }

  return (
    <>
      <form
        ref={box}
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          void change(login, true);
        }}
        style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "end" }}
      >
        <Field label={t("findByLogin")} name="login" value={login} onChange={(event) => setLogin(event.target.value)} />
        <Button type="submit">{t("appoint")}</Button>
      </form>
      {message && <p role="status">{message}</p>}
      {failed && <SendFailed onRetry={failed} />}
      {admins.length === 0 && <p className="muted">{t("noAdmins")}</p>}
      <ul style={{ display: "grid", gap: 10 }}>
        {admins.map((person) => (
          <li key={person.id} style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
            <span style={{ flex: "1 1 200px", overflowWrap: "anywhere" }}>
              <b>
                {person.firstName} {person.lastName}
              </b>
              <br />
              <span className="muted">{person.phone ?? person.email}</span>
            </span>
            <Button look="danger" small onClick={() => void change((person.phone ?? person.email)!, false)}>
              {t("remove")}
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
