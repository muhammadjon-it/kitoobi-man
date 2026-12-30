export const LANGUAGES = ["tg", "ru", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_COOKIE = "lang";

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.includes(value as Language);
}

/** The order of ADR-0012: the account, then the cookie, then the browser, then Tajik. */
export function chooseLanguage(from: { account?: string | null; cookie?: string | null; acceptLanguage?: string | null }): Language {
  if (isLanguage(from.account)) return from.account;
  if (isLanguage(from.cookie)) return from.cookie;

  const wanted = (from.acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag = "", ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { base: tag.split("-")[0]!.toLowerCase(), weight: q ? Number(q.slice(2)) : 1 };
    })
    .sort((a, b) => b.weight - a.weight);

  return wanted.map((item) => item.base).find(isLanguage) ?? "tg";
}
