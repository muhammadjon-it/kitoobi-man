import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { Shell } from "./shell";

/** The frame of a page, with the person who is signed in. */
export async function AppShell({ children }: { children: ReactNode }) {
  const user = await currentUser();
  const t = await getTranslations("common");
  const extra = [
    ...(hasRole(user, "owner") ? [{ href: "/owner", label: t("ownerSection") }] : []),
    ...(hasRole(user, "admin") ? [{ href: "/admin", label: t("adminSection") }] : []),
  ];
  return (
    <Shell user={user ? { name: `${user.firstName} ${user.lastName.slice(0, 1)}.` } : null} extra={extra}>
      {children}
    </Shell>
  );
}
