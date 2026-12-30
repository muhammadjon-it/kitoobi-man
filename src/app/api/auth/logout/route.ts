import { endSession } from "@/server/accounts/sessions";
import { clearedSessionCookie, readCookie, route, SESSION_COOKIE } from "@/server/http";

// A plain form posts here, so the answer sends the browser to the front page.
export const POST = route(async (request) => {
  await endSession(readCookie(request, SESSION_COOKIE));
  return new Response(null, { status: 303, headers: { location: "/", "set-cookie": clearedSessionCookie(request) } });
});
