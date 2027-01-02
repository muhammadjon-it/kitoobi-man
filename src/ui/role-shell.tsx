import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { currentUser } from "@/data/server";
import { hasRole, type Needed } from "@/shared/roles";
import { AppShell } from "./app-shell";
import { ButtonLink } from "./button";
import { State } from "./states";

/** The frame of the pages for one role. A reader sees whom the page is for, a guest signs in first (`Loaded`); every route checks again on its own. */
export async function RoleShell({ needs, children }: { needs: Needed; children: ReactNode }) {
  const user = await currentUser();
  // The page itself leads a guest to signing in: it knows its address.
  if (!user) return children;
  return <AppShell>{hasRole(user, needs) ? children : <NoAccess needs={needs} />}</AppShell>;
}

async function NoAccess({ needs }: { needs: Needed }) {
  const t = await getTranslations("common");
  return (
    <State page icon="lock" title={t(needs === "owner" ? "ownerOnly" : "adminOnly")}>
      <ButtonLink href="/catalog" look="soft">
        {t("toCatalog")}
      </ButtonLink>
    </State>
  );
}
