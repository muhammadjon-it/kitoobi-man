import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { waitingRequests } from "@/server/accounts/birth-date";
import { currentUser } from "@/server/accounts/current-user";
import { Requests } from "./requests";

export default async function RequestsPage() {
  if (!hasRole(await currentUser(), "admin")) return null;
  const t = await getTranslations("profile");
  return (
    <>
      <h1>{t("requests")}</h1>
      <Requests requests={await waitingRequests()} />
    </>
  );
}
