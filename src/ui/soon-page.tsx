import { getTranslations } from "next-intl/server";
import { signedInOr } from "@/data/server";
import { AppShell } from "./app-shell";
import { ButtonLink } from "./button";
import type { IconName } from "./icon";
import { State } from "./states";

/** The address of a part that opens later; links to it stay the same (017-D4). */
export async function SoonPage({ part, icon }: { part: "market" | "clubs"; icon: IconName }) {
  await signedInOr(`/${part}`);
  const t = await getTranslations("main");
  const common = await getTranslations("common");
  return (
    <AppShell>
      <State page icon={icon} title={t(`${part}Soon`)}>
        <p>{t(`${part}SoonText`)}</p>
        <ButtonLink href="/catalog" look="soft">
          {common("toCatalog")}
        </ButtonLink>
      </State>
    </AppShell>
  );
}
