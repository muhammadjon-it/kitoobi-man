import { requireOwner } from "@/server/access/roles";
import { createBook } from "@/server/catalog/books";
import { ok, readJson, route, text } from "@/server/http";

export const POST = route(async (request) => {
  await requireOwner(request);
  const body = await readJson(request);
  const field = (name: string) => text(body[name]);
  return ok(
    await createBook({
      uploadId: field("uploadId"),
      title: field("title"),
      author: field("author"),
      year: field("year"),
      categoryId: field("categoryId"),
      lang: field("lang"),
      age: field("age"),
      grade: field("grade"),
      subjectId: field("subjectId"),
    }),
  );
});
