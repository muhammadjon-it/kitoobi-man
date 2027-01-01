import { describe, expect, it } from "vitest";
import { askedPage, chapterAt, nextPage, previousPage, viewAt } from "./pager";

describe("turning pages", () => {
  it("[003-AC1] shows two pages like an open book on a computer and one on a phone", () => {
    // The cover lies alone; then an even page is always on the left, as in a printed book.
    expect([1, 2, 3, 4, 5, 6].map((page) => viewAt(page, 6, true))).toEqual([
      { page: 1, through: 1 },
      { page: 2, through: 3 },
      { page: 2, through: 3 },
      { page: 4, through: 5 },
      { page: 4, through: 5 },
      { page: 6, through: 6 },
    ]);
    expect([1, 2, 6].map((page) => viewAt(page, 6, false))).toEqual([{ page: 1, through: 1 }, { page: 2, through: 2 }, { page: 6, through: 6 }]);
    expect(viewAt(9, 6, false)).toEqual({ page: 6, through: 6 });
  });

  it("[003-AC2] goes forward and back without skipping a page and stops at the ends", () => {
    for (const two of [true, false]) {
      const seen: number[] = [];
      let view = viewAt(1, 7, two);
      for (let i = 0; i < 10; i++) {
        for (let n = view.page; n <= view.through; n++) if (!seen.includes(n)) seen.push(n);
        view = viewAt(nextPage(view, 7), 7, two);
      }
      expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7]);
      expect(view.through).toBe(7);
      for (let i = 0; i < 10; i++) view = viewAt(previousPage(view, 7, two), 7, two);
      expect(view.page).toBe(1);
    }
    // The left page is kept as the place, not the right one.
    expect(previousPage({ page: 6, through: 7 }, 8, true)).toBe(4);
    expect(previousPage({ page: 6, through: 6 }, 8, false)).toBe(5);
  });

  it("[003-AC5] stays in place for a missing page and says how many pages there are", () => {
    for (const text of ["", "0", "129", "-1", "2.5", "x", "1e2", "999999999999"]) expect(askedPage(text, 128), text).toBeNull();
    expect([" 34 ", "1", "128", "007"].map((text) => askedPage(text, 128))).toEqual([34, 1, 128, 7]);
  });

  it("[003-AC3] names the chapter of the page", () => {
    const chapters = [{ title: "Якум", startPage: 3 }, { title: "Дуюм", startPage: 10 }];
    expect([1, 3, 9, 10, 50].map((page) => chapterAt(chapters, page))).toEqual([-1, 0, 0, 1, 1]);
  });
});
