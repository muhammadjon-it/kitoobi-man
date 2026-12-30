// Not in a "use client" file: the server page reads the names too, and a client file gives it no values.
export type FilterValues = Record<"q" | "category" | "grade" | "subject" | "lang" | "age", string>;
export const NO_FILTERS: FilterValues = { q: "", category: "", grade: "", subject: "", lang: "", age: "" };
