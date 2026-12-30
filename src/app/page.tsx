import { getTranslations } from "next-intl/server";
import { LanguageSwitch } from "@/ui/language-switch";

export default async function HomePage() {
  const t = await getTranslations("common");
  return (
    <main>
      <LanguageSwitch />
      <h1>{t("catalog")}</h1>
    </main>
  );
}
