import { requireUser } from "@/server/access/roles";
import { applyBirthDate } from "@/server/accounts/birth-date";
import { ok, route } from "@/server/http";

export const POST = route(async (request) => {
  await applyBirthDate((await requireUser(request)).id);
  return ok();
});
