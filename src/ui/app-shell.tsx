import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { ageOn } from "@/server/clock";
import { Shell, type NavItem } from "./shell";

/** The frame of a page, with the person who is signed in. `colour` paints the bar on a phone. */
export async function AppShell({ children, colour }: { children: ReactNode; colour?: string }) {
  const user = await currentUser();
  const t = await getTranslations("common");
  const owner = hasRole(user, "owner");
  const items: NavItem[] = [
    { href: "/catalog", also: "/books", label: t("catalog"), icon: "book" },
    ...(owner
      ? ([
          { href: "/owner", also: "/owner/books", label: t("ownerBooks"), icon: "open" },
          { href: "/owner/dictionaries", label: t("categories"), icon: "list" },
          { href: "/owner/admins", label: t("admins"), icon: "people" },
        ] as const)
      : []),
    // The owner answers these requests on the page of the admins.
    ...(!owner && hasRole(user, "admin") ? ([{ href: "/admin/requests", label: t("birthDates"), icon: "date" }] as const) : []),
    ...(user ? ([{ href: "/profile", label: t("profile"), icon: "person" }] as const) : []),
  ];
  return (
    <Shell user={user ? { name: `${user.firstName} ${user.lastName.slice(0, 1)}.`, age: ageOn(user.birthDate) } : null} items={items} colour={colour}>
      {children}
    </Shell>
  );
}
