"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LogoMark } from "@/ui/logo";
import { ErrorState } from "@/ui/states";
import styles from "./error.module.css";

/** The menu needs the server that has just failed, so only the name of the site stands above. */
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <>
      <header className={styles.top}>
        <Link href="/">
          <LogoMark />
          {useTranslations("common")("appName")}
        </Link>
      </header>
      <main className={styles.main}>
        <ErrorState page onRetry={retry} />
      </main>
    </>
  );
}
