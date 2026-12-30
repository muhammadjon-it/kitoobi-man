import { getTranslations } from "next-intl/server";
import { AppShell } from "@/ui/app-shell";

export default async function HomePage() {
  const t = await getTranslations("common");
  return (
    <AppShell>
      <h1>{t("catalog")}</h1>
    </AppShell>
  );
}
