import { normalizeTajik } from "../text/normalize-tajik";
import type { Pdf } from "./reader";

/** The text of every page in Unicode; an empty string for a page that is only a picture. */
export async function pageTexts(pdf: Pdf): Promise<string[]> {
  const texts: string[] = [];
  for (let page = 1; page <= pdf.pages; page++) texts.push(normalizeTajik(await pdf.text(page)).text.trim());
  return texts;
}
