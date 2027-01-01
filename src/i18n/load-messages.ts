import type { Language } from "./choose-language";

// One file per area; add the name here when a new area appears.
export const AREAS = ["common", "auth", "owner", "book", "reader", "profile", "main"] as const;

export async function loadMessages(language: Language): Promise<Record<string, unknown>> {
  const loaded = await Promise.all(
    AREAS.map(async (area) => [area, (await import(`./messages/${language}/${area}.json`)).default] as const),
  );
  return Object.fromEntries(loaded);
}
