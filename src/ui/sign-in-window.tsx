"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { LoginForm } from "@/app/(auth)/login/login-form";
import { RegisterForm } from "@/app/(auth)/register/register-form";
import { closeDialog, openDialog, type SignInTab, useUi } from "@/state/ui";
import { Button } from "./button";
import { Dialog } from "./dialog";
import styles from "./sign-in-window.module.css";

const TABS = [
  ["login", "signIn"],
  ["register", "noAccount"],
] as const;

/** Signing in and registering over the main page (018-D1). `wanted` is the page a guest came for by its address. */
export function SignInWindow({ wanted }: { wanted: string }) {
  const t = useTranslations("auth");
  const book = useTranslations("book");
  const dialog = useUi((state) => state.dialog);
  const asked = dialog?.name === "sign-in" ? dialog : null;
  // A new reader under 18 is already signed in and reads a message first; then this page opens.
  const [after, setAfter] = useState<string | null>(null);

  useEffect(() => {
    if (wanted !== "/") openDialog({ name: "sign-in", tab: "login", next: wanted });
  }, [wanted]);

  const goOn = () => window.location.assign(after!);
  const close = () => {
    if (after) return goOn();
    // The address of the window is not the address of the main page.
    if (window.location.search) window.history.replaceState(null, "", "/");
    closeDialog();
  };
  const choose = (tab: SignInTab) => asked && openDialog({ ...asked, tab });
  const title = after ? t("underAgeTitle") : asked?.book ? book("signInToRead") : asked && asked.next !== "/" ? t("signInToGoOn") : t(asked?.tab === "register" ? "register" : "signInTitle");

  return (
    <Dialog open={asked !== null || after !== null} title={title} sheet onClose={close}>
      {after ? (
        <div className={styles.window}>
          <p>{t("underAge")}</p>
          <Button onClick={goOn}>{t("goOn")}</Button>
        </div>
      ) : (
        asked && (
          <div className={styles.window}>
            {asked.book && (
              <div className={styles.aim}>
                {/* eslint-disable-next-line @next/next/no-img-element -- served by our own checked route */}
                <img src={`/api/books/${asked.book.id}/cover`} alt="" width={34} height={48} />
                <p>{t("opensAfter", { title: asked.book.title })}</p>
              </div>
            )}
            <div className={styles.tabs} role="tablist">
              {TABS.map(([tab, name]) => (
                <button key={tab} type="button" role="tab" aria-selected={asked.tab === tab} onClick={() => choose(tab)}>
                  {t(name)}
                </button>
              ))}
            </div>
            {asked.tab === "login" ? <LoginForm next={asked.next} inWindow /> : <RegisterForm next={asked.next} inWindow={{ toSignIn: () => choose("login"), onUnderAge: setAfter }} />}
          </div>
        )
      )}
    </Dialog>
  );
}
