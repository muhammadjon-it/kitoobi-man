import { getTranslations } from "next-intl/server";
import { AppShell } from "@/ui/app-shell";
import { ButtonLink } from "@/ui/button";

// The same words for a draft, a hidden and a missing book (AC51).
export default async function BookNotFound() {
  const t = await getTranslations("book");
  return (
    <AppShell>
      <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
        <h1>{t("notFound")}</h1>
        <ButtonLink href="/catalog">{t("toCatalog")}</ButtonLink>
      </div>
    </AppShell>
  );
}
