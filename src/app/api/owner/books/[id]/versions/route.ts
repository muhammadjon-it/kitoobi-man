import { requireOwner } from "@/server/access/roles";
import { addVersion } from "@/server/catalog/versions";
import { ok, readJson, route, text } from "@/server/http";

export const POST = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  await requireOwner(request);
  const body = await readJson(request);
  return ok(await addVersion(Number((await params).id), { uploadId: text(body.uploadId), note: text(body.note) }));
});
