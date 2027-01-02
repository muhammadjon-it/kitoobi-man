import { getTranslations } from "next-intl/server";
import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import styles from "@/ui/owner.module.css";
import { Dictionary } from "./dictionary";

export default async function DictionariesPage() {
  const t = await getTranslations("owner");
  return (
    <Loaded needs="owner" at="/owner/dictionaries" queries={[queries.dictionaries]}>
      <h1>{t("dictionaries")}</h1>
      <div className={styles.two}>
        <Dictionary kind="categories" />
        <Dictionary kind="subjects" />
      </div>
    </Loaded>
  );
}
