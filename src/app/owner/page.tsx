import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function OwnerPage() {
  const t = await getTranslations("common");
  const owner = await getTranslations("owner");
  return (
    <>
      <h1>{t("ownerSection")}</h1>
      <ul style={{ display: "grid", gap: 12 }}>
        <li>
          <Link href="/owner/dictionaries">{owner("dictionaries")}</Link>
        </li>
        <li>
          <Link href="/owner/admins">{t("admins")}</Link>
        </li>
      </ul>
    </>
  );
}
