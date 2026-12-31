import type { ReactNode } from "react";
import { RoleShell } from "@/ui/role-shell";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return <RoleShell needs="owner">{children}</RoleShell>;
}
