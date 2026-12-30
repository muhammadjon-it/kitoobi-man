import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { listDictionaries } from "@/server/catalog/dictionaries";
import { NewBook } from "./new-book";

export default async function NewBookPage() {
  if (!hasRole(await currentUser(), "owner")) return null;
  const t = await getTranslations("owner");
  return (
    <>
      <h1>{t("newBook")}</h1>
      <NewBook dictionaries={await listDictionaries()} />
    </>
  );
}
