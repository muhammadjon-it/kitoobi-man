import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function AdminPage() {
  const t = await getTranslations();
  return (
    <>
      <h1>{t("common.adminSection")}</h1>
      <p>
        <Link href="/admin/requests" style={{ color: "var(--blue)", fontWeight: 600 }}>
          {t("profile.requests")}
        </Link>
      </p>
    </>
  );
}
