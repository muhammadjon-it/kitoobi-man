import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { currentUser } from "@/data/server";
import { hasRole, type Needed } from "@/shared/roles";
import { AppShell } from "./app-shell";
import { ButtonLink } from "./button";
import { SignInLink } from "./sign-in-link";
import { State } from "./states";

/** The frame of the pages for one role. Others see whom the page is for; every route checks again on its own. */
export async function RoleShell({ needs, children }: { needs: Needed; children: ReactNode }) {
  const user = await currentUser();
  return <AppShell>{hasRole(user, needs) ? children : <NoAccess signedIn={!!user} needs={needs} />}</AppShell>;
}

async function NoAccess({ signedIn, needs }: { signedIn: boolean; needs: Needed }) {
  const t = await getTranslations("common");
  return (
    <State page icon="lock" title={t(needs === "owner" ? "ownerOnly" : "adminOnly")}>
      {!signedIn && <SignInLink>{t("signIn")}</SignInLink>}
      <ButtonLink href="/catalog" look="soft">
        {t("toCatalog")}
      </ButtonLink>
    </State>
  );
}
