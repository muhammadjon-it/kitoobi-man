import { requireUser } from "@/server/access/roles";
import { askForBirthDate } from "@/server/accounts/birth-date";
import { ok, readJson, route, text } from "@/server/http";

export const POST = route(async (request) => {
  const user = await requireUser(request);
  const body = await readJson(request);
  await askForBirthDate(user, { birthDate: text(body.birthDate), reason: text(body.reason) });
  return ok();
});
