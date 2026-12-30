import { requireOwner } from "../access/roles";
import { ok, readJson, route, text } from "../http";
import { listDictionaries, saveEntry, type Kind } from "./dictionaries";

/** The same three handlers serve categories and subjects. */
export function dictionaryRoutes(kind: Kind) {
  const save = (withId: boolean) =>
    route(async (request) => {
      await requireOwner(request);
      const body = await readJson(request);
      const names = { nameTg: text(body.nameTg), nameRu: text(body.nameRu), nameEn: text(body.nameEn) };
      return ok(await saveEntry(kind, names, withId ? Number(body.id) || 0 : undefined));
    });

  return {
    GET: route(async (request) => {
      await requireOwner(request);
      return ok({ entries: (await listDictionaries())[kind] });
    }),
    POST: save(false),
    PATCH: save(true),
  };
}
