import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { listAdmins } from "@/server/accounts/admins";
import { currentUser } from "@/server/accounts/current-user";
import { Admins } from "./admins";

export default async function AdminsPage() {
  // The layout shows the refusal; nothing is read for anyone else.
  if (!hasRole(await currentUser(), "owner")) return null;
  const t = await getTranslations("common");
  return (
    <>
      <h1>{t("admins")}</h1>
      <Admins admins={await listAdmins()} />
    </>
  );
}
