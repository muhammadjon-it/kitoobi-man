import { getTranslations } from "next-intl/server";
import { ButtonLink } from "./button";
import { State } from "./states";

/** Why the page is closed: sign in, or whom it is for. */
export async function NoAccess({ signedIn, needs }: { signedIn: boolean; needs: "owner" | "admin" }) {
  const t = await getTranslations("common");
  return (
    <State page icon="lock" title={t(needs === "owner" ? "ownerOnly" : "adminOnly")}>
      {!signedIn && <ButtonLink href="/login">{t("signIn")}</ButtonLink>}
      <ButtonLink href="/catalog" look="soft">
        {t("toCatalog")}
      </ButtonLink>
    </State>
  );
}
