"use client";

import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Requests } from "@/app/admin/requests/requests";
import { type ApiFailure, callApi } from "@/data/api";
import { queries } from "@/data/queries";
import { closeDialog, openDialog, useUi } from "@/state/ui";
import { Avatar } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { Dialog } from "@/ui/dialog";
import { Field } from "@/ui/field";
import { Icon } from "@/ui/icon";
import styles from "@/ui/owner.module.css";
import { SendFailed } from "@/ui/states";

type Change = { login: string; admin: boolean };

export function Admins() {
  const t = useTranslations("owner");
  const common = useTranslations("common");
  const profile = useTranslations("profile");
  const { admins } = useSuspenseQuery(queries.admins).data;
  const { requests } = useSuspenseQuery(queries.requests).data;
  const adding = useUi(({ dialog }) => dialog?.name === "new-admin");
  const [login, setLogin] = useState("");
  const { mutate: change, reset, variables: last, data: person, error } = useMutation<{ firstName: string; lastName: string }, ApiFailure, Change>({
    mutationFn: (body) => callApi("/api/owner/admins", { body }),
    onSuccess: () => {
      setLogin("");
      closeDialog();
    },
  });
  const message = person
    ? t(last!.admin ? "appointed" : "removed", { name: `${person.firstName} ${person.lastName}` })
    : error?.code === "not_found"
      ? t("personNotFound")
      : error?.code === "conflict" && t("isOwner");

  // The answer stands where the person looks: in the dialog while it is open, else above the list.
  const answer = (
    <>
      {message && <p role="status">{message}</p>}
      {error && !message && <SendFailed code={error.code} onRetry={() => change(last!)} />}
    </>
  );

  return (
    <>
      <header className={styles.head}>
        <div>
          <h1>{common("admins")}</h1>
          <p className="muted">{t("adminsNote")}</p>
        </div>
        <Button
          onClick={() => {
            reset();
            openDialog({ name: "new-admin" });
          }}
        >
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
                <Button look="outline" small onClick={() => change({ login: (person.phone ?? person.email)!, admin: false })}>
                  {t("remove")}
                </Button>
              </li>
            ))}
          </ul>
        </section>
        <section className={styles.stack} aria-label={common("birthDates")}>
          <div className={styles.title}>
            <h2>{common("birthDates")}</h2>
            {requests.length > 0 && <span className="muted">{profile("requestCount", { count: requests.length })}</span>}
          </div>
          <Requests />
        </section>
      </div>
      <Dialog open={adding} title={t("newAdmin")}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            change({ login, admin: true });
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
