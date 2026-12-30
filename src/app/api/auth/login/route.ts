import { login, safeNext } from "@/server/accounts/login";
import { createSession } from "@/server/accounts/sessions";
import { languageCookie, ok, readJson, route, sessionCookie, text } from "@/server/http";

export const POST = route(async (request) => {
  const body = await readJson(request);
  const { userId, lang } = await login({ login: text(body.login), password: text(body.password) });
  const headers = new Headers();
  headers.append("set-cookie", sessionCookie(request, await createSession(userId)));
  headers.append("set-cookie", languageCookie(lang));
  return ok({ next: safeNext(body.next) }, headers);
});
