import { getTranslations } from "next-intl/server";
import { hasRole } from "@/server/access/roles";
import { currentUser } from "@/server/accounts/current-user";
import { listDictionaries } from "@/server/catalog/dictionaries";
import { Dictionary } from "./dictionary";

export default async function DictionariesPage() {
  if (!hasRole(await currentUser(), "owner")) return null;
  const t = await getTranslations("owner");
  const { categories, subjects } = await listDictionaries();
  return (
    <>
      <h1>{t("dictionaries")}</h1>
      <Dictionary kind="categories" title={t("categories")} entries={categories} />
      <Dictionary kind="subjects" title={t("subjects")} entries={subjects} />
    </>
  );
}
