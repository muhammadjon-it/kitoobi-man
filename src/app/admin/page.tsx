import { getTranslations } from "next-intl/server";

export default async function AdminPage() {
  const t = await getTranslations("common");
  return <h1>{t("adminSection")}</h1>;
}
