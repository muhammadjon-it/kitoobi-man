import { register } from "@/server/accounts/register";
import { createSession } from "@/server/accounts/sessions";
import { languageCookie, ok, readJson, route, sessionCookie, text } from "@/server/http";

export const POST = route(async (request) => {
  const body = await readJson(request);
  const lang = text(body.lang);
  const { userId, underAge } = await register({
    firstName: text(body.firstName),
    lastName: text(body.lastName),
    birthDate: text(body.birthDate),
    login: text(body.login),
    password: text(body.password),
    lang,
  });
  const headers = new Headers();
  headers.append("set-cookie", sessionCookie(request, await createSession(userId)));
  if (lang) headers.append("set-cookie", languageCookie(lang));
  return ok({ underAge }, headers);
});
