import { getTranslations } from "next-intl/server";
import { queries } from "@/data/queries";
import { Loaded } from "@/data/server";
import { Requests } from "./requests";

export default async function RequestsPage() {
  const t = await getTranslations("profile");
  return (
    <Loaded needs="admin" at="/admin/requests" queries={[queries.requests]}>
      <h1>{t("requests")}</h1>
      <Requests />
    </Loaded>
  );
}
