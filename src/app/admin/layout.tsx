import type { ReactNode } from "react";
import { RoleShell } from "@/ui/role-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RoleShell needs="admin">{children}</RoleShell>;
}
