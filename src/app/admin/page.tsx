import { redirect } from "next/navigation";
import { currentUser, signedInOr } from "@/data/server";
import { hasRole } from "@/shared/roles";

/** The birth date requests are the only work of an admin so far. The layout refuses everyone else. */
export default async function AdminPage() {
  await signedInOr("/admin");
  if (hasRole(await currentUser(), "admin")) redirect("/admin/requests");
}
