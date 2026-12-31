"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { callApi } from "@/ui/api";
import { Avatar } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Dialog } from "@/ui/dialog";
import { Field } from "@/ui/field";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";
import { SendFailed } from "@/ui/states";

type Person = { id: number; firstName: string; lastName: string; phone: string | null; email: string | null };

export function Admins({ admins, requests }: { admins: Person[]; requests: ReactNode }) {
  const t = useTranslations("owner");
  const common = useTranslations("common");
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [login, setLogin] = useState("");
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState<(() => void) | null>(null);

  async function change(who: string, admin: boolean) {
    setMessage("");
    setFailed(null);
    const result = await callApi<{ firstName: string; lastName: string }>("/api/owner/admins", { body: { login: who, admin } });
    if (result.ok) {
      setMessage(t(admin ? "appointed" : "removed", { name: `${result.data.firstName} ${result.data.lastName}` }));
      setLogin("");
      setAdding(false);
      router.refresh();
    } else if (result.error.code === "not_found") setMessage(t("personNotFound"));
    else if (result.error.code === "conflict") setMessage(t("isOwner"));
    else setFailed(() => () => void change(who, admin));
  }

  function openForm(open: boolean) {
    setMessage("");
    setFailed(null);
    setAdding(open);
  }

  // The answer stands where the person looks: in the dialog while it is open, else above the list.
  const answer = (
    <>
      {message && <p role="status">{message}</p>}
      {failed && <SendFailed onRetry={failed} />}
    </>
  );

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>{common("admins")}</h1>
          <p className="muted">{t("adminsNote")}</p>
        </div>
        <Button onClick={() => openForm(true)}>
          <Icon name="plus" size={20} />
          {t("newAdmin")}
        </Button>
      </header>
      <div className={styles.two}>
        <section className={styles.stack}>
          <div className={styles.title}>
            <h2>{t("adminList")}</h2>
          </div>
          {!adding && answer}
          {admins.length === 0 && <p className="muted">{t("noAdmins")}</p>}
          <ul className={styles.list}>
            {admins.map((person) => (
              <li key={person.id} className={styles.person}>
                <Avatar name={person.firstName} look="pale" />
                <span className={styles.grow}>
                  <b>
                    {person.firstName} {person.lastName}
                  </b>
                  <br />
                  <span className="muted">{person.phone ?? person.email}</span>
                </span>
                <Button look="outline" small onClick={() => void change((person.phone ?? person.email)!, false)}>
                  {t("remove")}
                </Button>
              </li>
            ))}
          </ul>
        </section>
        {requests}
      </div>
      <Dialog open={adding} title={t("newAdmin")} onClose={() => openForm(false)}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void change(login, true);
          }}
          className={styles.stack}
        >
          <Field label={t("findByLogin")} name="login" value={login} onChange={(event) => setLogin(event.target.value)} />
          {adding && answer}
          <Button type="submit">{t("appoint")}</Button>
        </form>
      </Dialog>
    </>
  );
}
