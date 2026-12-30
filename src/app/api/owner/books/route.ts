import { requireOwner } from "@/server/access/roles";
import { bookInput } from "@/server/catalog/book-rules";
import { createBook } from "@/server/catalog/books";
import { ok, readJson, route, text } from "@/server/http";

export const POST = route(async (request) => {
  await requireOwner(request);
  const body = await readJson(request);
  return ok(await createBook({ ...bookInput(body), uploadId: text(body.uploadId) }));
});
