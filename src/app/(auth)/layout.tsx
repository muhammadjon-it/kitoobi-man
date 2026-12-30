import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { currentUser } from "@/server/accounts/current-user";
import { LanguageSwitch } from "@/ui/language-switch";
import { LogoMark } from "@/ui/logo";
import styles from "./auth.module.css";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations();
  return (
    <div className={styles.page}>
      <section className={styles.side}>
        <Link href="/" className={styles.logo}>
          <LogoMark />
          {t("common.appName")}
        </Link>
        <p className={styles.slogan}>{t("auth.slogan")}</p>
        <p className={styles.sloganText}>{t("auth.sloganText")}</p>
      </section>
      <main className={styles.form}>
        <div>
          <LanguageSwitch signedIn={!!(await currentUser())} />
          {children}
        </div>
      </main>
    </div>
  );
}
