import { requireOwner } from "@/server/access/roles";
import { listAdmins, setAdmin } from "@/server/accounts/admins";
import { ok, readJson, route, text } from "@/server/http";

export const GET = route(async (request) => {
  await requireOwner(request);
  return ok({ admins: await listAdmins() });
});

export const POST = route(async (request) => {
  await requireOwner(request);
  const body = await readJson(request);
  return ok(await setAdmin(text(body.login), body.admin === true));
});
