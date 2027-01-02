import { getTranslations } from "next-intl/server";
import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { NewBook } from "./new-book";

export default async function NewBookPage() {
  const t = await getTranslations("owner");
  return (
    <Loaded needs="owner" at="/owner/books/new" queries={[queries.dictionaries]}>
      <h1>{t("newBook")}</h1>
      <NewBook />
    </Loaded>
  );
}
