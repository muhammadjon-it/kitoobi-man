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

/** The catalogue with this choice; an empty choice leaves no trace in the address. */
export function catalogAddress(values: Partial<FilterValues> = {}): string {
  const query = new URLSearchParams(Object.entries(values).filter(([, value]) => value.trim()));
  return query.size > 0 ? `/catalog?${query}` : "/catalog";
}
