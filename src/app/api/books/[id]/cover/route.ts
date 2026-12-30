import { Readable } from "node:stream";
import { hasRole } from "@/server/access/roles";
import { sessionUserOf } from "@/server/accounts/sessions";
import { findBook } from "@/server/catalog/books";
import { AppError } from "@/server/errors";
import { fileStore } from "@/server/files/file-store";
import { route } from "@/server/http";

// The cover of a published book is for everyone; a draft or hidden book only for the owner (AC51).
export const GET = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => {
  const book = await findBook(Number((await params).id));
  const open = book && (book.status === "published" || hasRole(await sessionUserOf(request), "owner"));
  if (!open) throw new AppError("not_found");
  const body = Readable.toWeb(fileStore().openRead(book.coverKey)) as ReadableStream<Uint8Array>;
  return new Response(body, { headers: { "content-type": "image/webp", "cache-control": "private, max-age=300" } });
});
