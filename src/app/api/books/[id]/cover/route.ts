import { Readable } from "node:stream";
import { requireKnownBook } from "@/server/access/book-access";
import { sessionUserOf } from "@/server/accounts/sessions";
import { findBook } from "@/server/catalog/books";
import { fileStore } from "@/server/files/file-store";
import { route } from "@/server/http";

// The cover of a published book is for everyone; a draft or hidden book only for the owner (AC51).
export const GET = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const id = Number((await params).id);
  await requireKnownBook(await sessionUserOf(request), id);
  const body = Readable.toWeb(fileStore().openRead((await findBook(id))!.coverKey)) as ReadableStream<Uint8Array>;
  return new Response(body, { headers: { "content-type": "image/webp", "cache-control": "private, max-age=300" } });
});
