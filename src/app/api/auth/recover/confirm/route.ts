import { confirmRecovery } from "@/server/accounts/recovery";
import { createSession } from "@/server/accounts/sessions";
import { ok, readJson, route, sessionCookie, text } from "@/server/http";

export const POST = route(async (request) => {
  const body = await readJson(request);
  const { userId } = await confirmRecovery({
    login: text(body.login),
    code: text(body.code),
    token: text(body.token),
    password: text(body.password),
  });
  return ok({}, new Headers({ "set-cookie": sessionCookie(request, await createSession(userId)) }));
});
