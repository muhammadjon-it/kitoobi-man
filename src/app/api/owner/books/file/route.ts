import { requireOwner } from "@/server/access/roles";
import { AppError } from "@/server/errors";
import { ok, route } from "@/server/http";
import { takePdf } from "@/server/pdf/intake";

// The body is the PDF itself, so it streams to disk and is never held whole by the form parser.
export const POST = route(async (request) => {
  await requireOwner(request);
  if (!request.body) throw new AppError("validation", { file: "required" });
  const declared = Number(request.headers.get("content-length"));
  const { id, pages } = await takePdf(request.body, declared > 0 ? declared : null);
  return ok({ uploadId: id, pages });
});
