import { sessionUserOf } from "@/server/accounts/sessions";
import { searchBooks } from "@/server/catalog/search";
import { ok, route } from "@/server/http";

export const GET = route(async (request) => {
  const query = new URL(request.url).searchParams;
  const filters = Object.fromEntries(["q", "category", "grade", "subject", "lang", "age"].map((name) => [name, query.get(name)]));
  return ok(await searchBooks(await sessionUserOf(request), filters));
});
