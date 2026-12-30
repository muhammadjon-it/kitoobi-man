export type ApiError = { code: string; fields?: Record<string, string>; [extra: string]: unknown };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

/** One way for screens to call our JSON routes. A lost connection is the error `network`. */
export async function callApi<T = unknown>(url: string, init: { method?: string; body?: unknown } = {}): Promise<ApiResult<T>> {
  try {
    const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
    const isFile = typeof Blob !== "undefined" && init.body instanceof Blob;
    const response = await fetch(url, {
      method: init.method ?? (init.body === undefined ? "GET" : "POST"),
      headers: init.body === undefined || isForm || isFile ? undefined : { "content-type": "application/json" },
      body: init.body === undefined ? undefined : isForm || isFile ? (init.body as BodyInit) : JSON.stringify(init.body),
    });
    return (await response.json()) as ApiResult<T>;
  } catch {
    return { ok: false, error: { code: "network" } };
  }
}
