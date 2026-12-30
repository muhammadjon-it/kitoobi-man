import type { ReactNode } from "react";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { AppShell } from "@/ui/app-shell";
import { NoAccess } from "@/ui/no-access";

// The pages are refused here; every route they call checks again on its own.
export default async function OwnerLayout({ children }: { children: ReactNode }) {
  const user = await currentUser();
  return <AppShell>{hasRole(user, "owner") ? children : <NoAccess signedIn={!!user} needs="owner" />}</AppShell>;
}
