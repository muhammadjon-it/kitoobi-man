/** Why a request failed. A lost connection has the code `network`. */
export class ApiFailure extends Error {
  constructor(
    readonly code: string,
    readonly fields: Record<string, string> = {},
    readonly extra: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

type Init = { method?: string; body?: unknown; headers?: Record<string, string> };

/** One way to call our routes: gives the data or throws an `ApiFailure`. A file goes as it is, the rest as JSON. */
export async function callApi<T = unknown>(url: string, { method, body, headers }: Init = {}): Promise<T> {
  const isFile = body instanceof Blob;
  const answer = await fetch(url, {
    method: method ?? (body === undefined ? "GET" : "POST"),
    headers: { ...headers, ...(body !== undefined && !isFile && { "content-type": "application/json" }) },
    body: isFile ? body : JSON.stringify(body),
    cache: "no-store",
  })
    .then((response) => response.json())
    .catch(() => ({ ok: false, error: { code: "network" } }));
  if (answer.ok) return answer.data as T;
  const { code, fields, ...extra } = answer.error;
  throw new ApiFailure(code, fields, extra);
}
