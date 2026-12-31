export const ORIGIN = "http://localhost:3000";

/** A request as a browser on our own site would send it. */
export function request(path: string, options: { method?: string; body?: unknown; cookie?: string; origin?: string } = {}): Request {
  const headers = new Headers({ host: "localhost:3000", origin: options.origin ?? ORIGIN });
  if (options.cookie) headers.set("cookie", options.cookie);
  let body: BodyInit | undefined;
  if (options.body instanceof FormData) body = options.body;
  else if (options.body !== undefined) {
    headers.set("content-type", "application/json");
    body = JSON.stringify(options.body);
  }
  return new Request(`${ORIGIN}${path}`, { method: options.method ?? (body ? "POST" : "GET"), headers, body });
}

/** The session cookie from an answer, ready to send back. */
export function cookieFrom(response: Response): string {
  const set = response.headers.getSetCookie().find((c) => c.startsWith("sid="));
  return set ? set.split(";")[0]! : "";
}
