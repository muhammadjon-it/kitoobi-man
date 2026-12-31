// Not in a "use client" file: the server page reads the names too, and a client file gives it no values.
export type FilterValues = Record<"q" | "category" | "grade" | "subject" | "lang" | "age", string>;
export const NO_FILTERS: FilterValues = { q: "", category: "", grade: "", subject: "", lang: "", age: "" };

export type Query = Record<string, string | string[] | undefined>;

export function readFilters(query: Query): FilterValues {
  return Object.fromEntries(
    Object.keys(NO_FILTERS).map((name) => {
      const value = query[name];
      return [name, typeof value === "string" ? value : ""];
    }),
  ) as FilterValues;
}

/** The choice as a part of an address; what is not chosen leaves no trace. */
export const asQuery = (values: Partial<FilterValues>): string => new URLSearchParams(Object.entries(values).filter(([, value]) => value.trim())).toString();

export function catalogAddress(values: Partial<FilterValues> = {}): string {
  const query = asQuery(values);
  return query ? `/catalog?${query}` : "/catalog";
}
