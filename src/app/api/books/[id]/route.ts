import { sessionUserOf } from "@/server/accounts/sessions";
import { bookPage } from "@/server/catalog/book-page";
import { ok, route } from "@/server/http";

export const GET = route<{ params: Promise<{ id: string }> }>(async (request, { params }) => ok(await bookPage(await sessionUserOf(request), Number((await params).id))));
