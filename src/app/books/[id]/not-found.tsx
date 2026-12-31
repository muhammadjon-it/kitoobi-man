import { getTranslations } from "next-intl/server";
import { AppShell } from "@/ui/app-shell";
import { ButtonLink } from "@/ui/button";
import { State } from "@/ui/states";

// The same words for a draft, a hidden and a missing book (AC51).
export default async function BookNotFound() {
  const t = await getTranslations("book");
  return (
    <AppShell>
      <State page icon="book" title={t("notFound")}>
        <ButtonLink href="/catalog" look="soft">
          {t("toCatalog")}
        </ButtonLink>
      </State>
    </AppShell>
  );
}
