import { requireAdmin } from "@/server/access/roles";
import { decideRequest, waitingRequests } from "@/server/accounts/birth-date";
import { ok, readJson, route, text } from "@/server/http";

export const GET = route(async (request) => {
  await requireAdmin(request);
  return ok({ requests: await waitingRequests() });
});

export const POST = route(async (request) => {
  const admin = await requireAdmin(request);
  const body = await readJson(request);
  await decideRequest(admin.id, { id: Number(body.id), approve: body.approve === true, answer: text(body.answer) });
  return ok();
});
