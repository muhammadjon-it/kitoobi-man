import { getTranslations } from "next-intl/server";
import { Requests } from "@/app/admin/requests/requests";
import { hasRole } from "@/server/access/roles";
import { listAdmins } from "@/server/accounts/admins";
import { waitingRequests } from "@/server/accounts/birth-date";
import { currentUser } from "@/server/accounts/current-user";
import styles from "@/ui/owner.module.css";
import { Admins } from "./admins";

export default async function AdminsPage() {
  // The layout shows the refusal; nothing is read for anyone else.
  if (!hasRole(await currentUser(), "owner")) return null;
  const t = await getTranslations("common");
  const profile = await getTranslations("profile");
  const waiting = await waitingRequests();
  const requests = (
    <section className={styles.stack} aria-label={t("birthDates")}>
      <div className={styles.title}>
        <h2>{t("birthDates")}</h2>
        {waiting.length > 0 && <span className="muted">{profile("requestCount", { count: waiting.length })}</span>}
      </div>
      <Requests requests={waiting} />
    </section>
  );
  return <Admins admins={await listAdmins()} requests={requests} />;
}
