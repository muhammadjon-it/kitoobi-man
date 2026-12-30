import type { ReactNode } from "react";
import { currentUser } from "@/server/accounts/current-user";
import { Shell } from "./shell";

/** The frame of a page, with the person who is signed in. */
export async function AppShell({ children }: { children: ReactNode }) {
  const user = await currentUser();
  return <Shell user={user ? { name: `${user.firstName} ${user.lastName.slice(0, 1)}.` } : null}>{children}</Shell>;
}
