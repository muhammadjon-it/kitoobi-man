/** The pages on the screen: one, or two side by side. */
export type View = { page: number; through: number };

/** The cover lies alone; after it an even page is on the left and an odd one on the right, as in a printed book. */
export function viewAt(page: number, pages: number, two: boolean): View {
  const asked = Math.min(Math.max(page, 1), pages);
  if (!two || asked === 1) return { page: asked, through: asked };
  const left = asked - (asked % 2);
  return { page: left, through: Math.min(left + 1, pages) };
}

export const nextPage = (view: View, pages: number): number => Math.min(view.through + 1, pages);
/** The first page of the view before this one. */
export const previousPage = (view: View, pages: number, two: boolean): number => viewAt(view.page - 1, pages, two).page;

/** The page typed by the reader, or null when the book has no such page. */
export function askedPage(text: string, pages: number): number | null {
  const typed = text.trim();
  const page = Number(typed);
  return /^\d{1,9}$/.test(typed) && page >= 1 && page <= pages ? page : null;
}

/** The place of the chapter in the list, or -1 before the first one. */
export const chapterAt = (chapters: { startPage: number }[], page: number): number => chapters.findLastIndex(({ startPage }) => startPage <= page);
