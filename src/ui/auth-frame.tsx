import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { currentUser } from "@/server/accounts/current-user";
import styles from "./auth-frame.module.css";
import { LanguageSwitch } from "./language-switch";
import { LogoMark } from "./logo";
import { Ornament } from "./ornament";

// The drawn covers of design v5, in the order of its screens Login, Register and Recover.
const COVERS = {
  login: ["tab", "yod", "shoh", "eng", "rob"],
  register: ["zabon", "math", "alifbo", "music", "road"],
  recover: ["eng", "shoh", "yod", "tab", "zabon"],
};

/** The two halves of the pages about the account: covers on blue, and the form. */
export async function AuthFrame({ page, children }: { page: keyof typeof COVERS; children: ReactNode }) {
  const t = await getTranslations();
  return (
    <div className={styles.page}>
      <section className={styles.side}>
        <div className={styles.text}>
          <Link href="/" className={styles.logo}>
            <LogoMark light />
            {t("common.appName")}
          </Link>
          <div className={styles.slogan}>
            <p>{t(`auth.sides.${page}.title`)}</p>
            <p className={styles.small}>{t(`auth.sides.${page}.text`)}</p>
          </div>
        </div>
        <div className={styles.covers}>
          {COVERS[page].map((name) => (
            // eslint-disable-next-line @next/next/no-img-element -- a small ready file
            <img key={name} src={`/covers/${name}.webp`} alt="" width={600} height={848} />
          ))}
        </div>
        <div className={styles.board}>
          <Ornament />
        </div>
      </section>
      <div className={styles.language}>
        <LanguageSwitch signedIn={!!(await currentUser())} />
      </div>
      <main className={styles.form}>
        <div>{children}</div>
      </main>
    </div>
  );
}
