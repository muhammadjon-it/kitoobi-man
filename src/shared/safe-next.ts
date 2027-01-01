/** Only a path on our own site; anything else goes to the front page. */
export function safeNext(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/")) return "/";
  // Read as a browser reads it: "/\\evil", "//evil" and "/<tab>/evil" are all addresses of another site.
  const own = "http://own.invalid";
  const url = URL.canParse(next, own) ? new URL(next, own) : null;
  if (url?.origin !== own || url.pathname.startsWith("//")) return "/";
  return `${url.pathname}${url.search}${url.hash}`;
}

/** One page of the account leads to another without losing where the person came from (001-AC5). */
export const withNext = (page: "/login" | "/register" | "/recover", next: string): string => (next === "/" ? page : `${page}?next=${encodeURIComponent(next)}`);
