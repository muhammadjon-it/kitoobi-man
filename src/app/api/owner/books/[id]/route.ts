import { requireOwner } from "@/server/access/roles";
import { bookInput } from "@/server/catalog/book-rules";
import { updateBook } from "@/server/catalog/books";
import { ok, readJson, route } from "@/server/http";

export const PATCH = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  await requireOwner(request);
  return ok(await updateBook(Number((await params).id), bookInput(await readJson(request))));
});
