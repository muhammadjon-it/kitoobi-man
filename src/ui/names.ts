export type Named = { nameTg: string; nameRu: string; nameEn: string };

/** The name of a category or subject in the language of the page. */
export const nameIn = (entry: Named, locale: string): string => (locale === "ru" ? entry.nameRu : locale === "en" ? entry.nameEn : entry.nameTg);
