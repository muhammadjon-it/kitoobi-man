import { API_URL } from "@/data/server";

// What belongs to this connection only. `fetch` sets these anew for the next one.
const OWN = ["host", "connection", "content-length", "transfer-encoding", "expect"];

/**
 * Passes a request on to the backend, so visitors know one address only (ADR-0013). The body goes through as it
 * comes: `rewrites` of Next.js would cut a book at 10 MB.
 */
async function pass(request: Request): Promise<Response> {
  const { pathname, search } = new URL(request.url);
  const headers = new Headers(request.headers);
  headers.set("x-forwarded-host", request.headers.get("host") ?? "");
  headers.set("x-file-size", request.headers.get("content-length") ?? "unknown");
  for (const name of OWN) headers.delete(name);
  try {
    const init = { method: request.method, headers, body: request.body, duplex: "half", redirect: "manual", cache: "no-store" };
    return await fetch(API_URL + pathname + search, init as RequestInit);
  } catch {
    console.error("The backend does not answer:", request.method, pathname);
    return Response.json({ ok: false, error: { code: "service_down" } }, { status: 503 });
  }
}

export { pass as GET, pass as POST, pass as PUT, pass as PATCH, pass as DELETE };
