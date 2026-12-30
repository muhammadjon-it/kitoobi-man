import { requestRecovery } from "@/server/accounts/recovery";
import { ok, readCookie, readJson, route, text } from "@/server/http";

export const POST = route(async (request) => {
  const body = await readJson(request);
  return ok(await requestRecovery(text(body.login), readCookie(request, "lang")));
});
