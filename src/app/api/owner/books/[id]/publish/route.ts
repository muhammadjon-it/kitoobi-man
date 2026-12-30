import { requireOwner } from "@/server/access/roles";
import { publishBook } from "@/server/catalog/publish";
import { ok, readJson, route } from "@/server/http";

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  await requireOwner(request);
  await publishBook(Number((await params).id), (await readJson(request)).permission === true);
  return ok();
});
