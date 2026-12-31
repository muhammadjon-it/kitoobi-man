import { getTranslations } from "next-intl/server";
import { AppShell } from "@/ui/app-shell";
import { ButtonLink } from "@/ui/button";
import { State } from "@/ui/states";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <AppShell>
      <State page icon="search" title={t("notFound")}>
        <ButtonLink href="/catalog" look="soft">
          {t("toCatalog")}
        </ButtonLink>
      </State>
    </AppShell>
  );
}
