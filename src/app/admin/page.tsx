import { redirect } from "next/navigation";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";

/** The birth date requests are the only work of an admin so far. The layout refuses everyone else. */
export default async function AdminPage() {
  if (!hasRole(await currentUser(), "admin")) return null;
  redirect("/admin/requests");
}
