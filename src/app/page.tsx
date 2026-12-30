import { getTranslations } from "next-intl/server";
import { Shell } from "@/ui/shell";

export default async function HomePage() {
  const t = await getTranslations("common");
  return (
    <Shell>
      <h1>{t("catalog")}</h1>
    </Shell>
  );
}
