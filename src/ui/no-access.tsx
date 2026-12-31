import { getTranslations } from "next-intl/server";
import { ButtonLink } from "./button";

/** Why the page is closed: sign in, or whom it is for. */
export async function NoAccess({ signedIn, needs }: { signedIn: boolean; needs: "owner" | "admin" }) {
  const t = await getTranslations("common");
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
      <h1>{t(needs === "owner" ? "ownerOnly" : "adminOnly")}</h1>
      {!signedIn && <ButtonLink href="/login">{t("signIn")}</ButtonLink>}
      <ButtonLink href="/catalog" look="outline">
        {t("toCatalog")}
      </ButtonLink>
    </div>
  );
}
