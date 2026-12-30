import { requireOwner } from "@/server/access/roles";
import { requestChapters } from "@/server/ai/find-chapters";
import { confirmChapters, editorChapters, latestVersion, saveDraft } from "@/server/catalog/chapters";
import { AppError } from "@/server/errors";
import { ok, readJson, route } from "@/server/http";

type Context = { params: Promise<{ id: string }> };
const bookId = async ({ params }: Context) => Number((await params).id);

export const GET = route<Context>(async (request, context) => {
  await requireOwner(request);
  return ok(await editorChapters(await bookId(context)));
});

export const PUT = route<Context>(async (request, context) => {
  await requireOwner(request);
  await saveDraft(await bookId(context), (await readJson(request)).chapters);
  return ok();
});

export const POST = route<Context>(async (request, context) => {
  await requireOwner(request);
  const { action } = await readJson(request);
  if (action === "confirm") await confirmChapters(await bookId(context));
  else if (action === "retry") await requestChapters((await latestVersion(await bookId(context))).id);
  else throw new AppError("validation");
  return ok();
});
