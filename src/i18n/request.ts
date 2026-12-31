import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { currentUser } from "@/data/server";
import { chooseLanguage, LANGUAGE_COOKIE } from "./choose-language";
import { loadMessages } from "./load-messages";

export default getRequestConfig(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  // Without the backend the site still speaks: the cookie and the browser decide.
  const user = await currentUser().catch(() => null);
  const locale = chooseLanguage({
    account: user?.lang,
    cookie: cookieStore.get(LANGUAGE_COOKIE)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });
  return { locale, messages: await loadMessages(locale), timeZone: "Asia/Dushanbe" };
});
