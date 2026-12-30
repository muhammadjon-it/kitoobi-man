import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { myRequest } from "@/server/accounts/birth-date";
import { currentUser } from "@/server/accounts/current-user";
import { ageOn } from "@/server/clock";
import { AppShell } from "@/ui/app-shell";
import { showDate } from "@/ui/dates";
import { BirthDate } from "./birth-date";
import styles from "./profile.module.css";

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent("/profile")}`);
  const t = await getTranslations("profile");
  const facts = [
    [user.phone ? t("phone") : t("email"), user.phone ?? user.email],
    [t("birthDate"), showDate(user.birthDate)],
    [t("siteLanguage"), t(`languages.${user.lang}`)],
  ];
  return (
    <AppShell>
      <header className={styles.head}>
        <span className={styles.letter} aria-hidden="true">
          {user.firstName.slice(0, 1)}
        </span>
        <div>
          <h1>
            {user.firstName} {user.lastName}
          </h1>
          <p>{t("roleAndAge", { role: t(`roles.${user.role}`), age: ageOn(user.birthDate) })}</p>
        </div>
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
        </section>
        <section>
          <h2>{t("wrongDate")}</h2>
          <BirthDate request={await myRequest(user.id)} />
        </section>
      </div>
    </AppShell>
  );
}
