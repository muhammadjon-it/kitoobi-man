"use client";

import { useTranslations } from "next-intl";
import { useMe } from "@/data/use-me";
import { ageOn } from "@/shared/clock";
import { Avatar } from "@/ui/avatar";
import { Button } from "@/ui/button";
import { showDate } from "@/ui/dates";
import { Icon } from "@/ui/icon";
import { Ornament } from "@/ui/ornament";
import { BirthDate } from "./birth-date";
import styles from "./profile.module.css";

export function Profile() {
  const t = useTranslations("profile");
  const common = useTranslations("common");
  const user = useMe();
  // Signed out in another window: the next click leads to the sign-in page.
  if (!user) return null;
  const facts = [
    [user.phone ? t("phone") : t("email"), user.phone ?? user.email],
    [t("birthDate"), showDate(user.birthDate)],
    [t("siteLanguage"), t(`languages.${user.lang}`)],
  ];
  return (
    <>
      <header className={styles.head}>
        <div className={styles.person}>
          <Avatar name={user.firstName} look="big" />
          <div>
            <h1>
              {user.firstName} {user.lastName}
            </h1>
            <p>{t("roleAndAge", { role: t(`roles.${user.role}`), age: ageOn(user.birthDate) })}</p>
          </div>
        </div>
        <Ornament colour="#8C9CE6" />
      </header>
      <div className={styles.columns}>
        <section>
          <h2>{t("myData")}</h2>
          <dl className={styles.facts}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <form action="/api/auth/logout" method="post">
            <Button type="submit" look="leave">
              <Icon name="out" size={22} />
              {common("signOut")}
            </Button>
          </form>
        </section>
        <section>
          <h2>{t("wrongDate")}</h2>
          <BirthDate request={user.request} />
        </section>
      </div>
    </>
  );
}
