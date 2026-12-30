import { AppError } from "./errors";

export const SESSION_COOKIE = "sid";
const YEAR = 365 * 24 * 60 * 60;

export function ok(data: unknown = {}, headers?: Headers): Response {
  return Response.json({ ok: true, data }, { headers });
}

function refusal(error: AppError): Response {
  return Response.json(
    { ok: false, error: { code: error.code, ...(error.fields && { fields: error.fields }), ...error.extra } },
    { status: error.status },
  );
}

/** Writes are accepted only from our own pages (ADR-0003). */
export function assertOwnOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) throw new AppError("forbidden");
}

/** Every route runs through this: origin check, refusals as JSON, nothing personal in the log. */
export function route<C = unknown>(handler: (request: Request, context: C) => Promise<Response>) {
  return async (request: Request, context?: C): Promise<Response> => {
    try {
      if (request.method !== "GET" && request.method !== "HEAD") assertOwnOrigin(request);
      return await handler(request, context as C);
    } catch (error) {
      if (error instanceof AppError) return refusal(error);
      console.error("Request failed:", request.method, new URL(request.url).pathname, error instanceof Error ? error.name : "unknown");
      return refusal(new AppError("internal"));
    }
  };
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // Not JSON: answered below.
  }
  throw new AppError("validation");
}

export const text = (value: unknown): string => (typeof value === "string" ? value : "");

export function readCookie(request: Request, name: string): string | null {
  for (const part of (request.headers.get("cookie") ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

function secure(request: Request): string {
  const { hostname } = new URL(request.url);
  return hostname === "localhost" || hostname === "127.0.0.1" ? "" : "; Secure";
}

export function sessionCookie(request: Request, token: string): string {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${YEAR}${secure(request)}`;
}

export function clearedSessionCookie(request: Request): string {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure(request)}`;
}

export function languageCookie(language: string): string {
  return `lang=${language}; Path=/; SameSite=Lax; Max-Age=${YEAR}`;
}
