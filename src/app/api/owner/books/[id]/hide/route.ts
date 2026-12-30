import { requireOwner } from "@/server/access/roles";
import { hideBook } from "@/server/catalog/publish";
import { ok, route } from "@/server/http";

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  await requireOwner(request);
  await hideBook(Number((await params).id));
  return ok();
});
