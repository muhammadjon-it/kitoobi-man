import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/ui/button";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <main style={{ padding: 20, display: "grid", gap: 16, justifyItems: "start" }}>
      <h1>{t("notFound")}</h1>
      <ButtonLink href="/catalog">{t("toCatalog")}</ButtonLink>
    </main>
  );
}
