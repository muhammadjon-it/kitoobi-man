import { beforeEach, describe, expect, it } from "vitest";
import { Prisma } from "../prisma/generated/client";
import { literature } from "../test/catalog";
import { request } from "../test/request";
import { at, db, useApp } from "../test/app";
import { firstGrade, newestBooks, noBooks } from "../test/services";


let categoryId = 0;
let made = 0;

/** Only the row: the main page reads nothing else about a book. */
async function add(title: string, over: Partial<Prisma.BookUncheckedCreateInput> = {}): Promise<void> {
  made += 1;
  await db().book.create({ data: { title, author: "Муаллиф", year: 2024, categoryId, lang: "tg", age: 6, status: "published", searchText: title, dedupeKey: String(made), createdAt: new Date(2026, 0, made), ...over } });
}

describe("the main page", () => {
  useApp();
  beforeEach(async () => {
    made = 0;
    categoryId = await literature();
  });

  it("[014-AC3] takes the seven newest published books and no drafts or hidden ones", async () => {
    for (const title of ["1", "2", "3", "4", "5", "6", "7", "8"]) await add(title);
    await add("draft", { status: "draft" });
    await add("hidden", { status: "hidden" });
    expect((await newestBooks()).map((book) => book.title)).toEqual(["8", "7", "6", "5", "4", "3", "2"]);
  });

  it("[014-AC4] gives no real covers while fewer than five books are published", async () => {
    for (const title of ["1", "2", "3", "4"]) await add(title);
    await add("hidden", { status: "hidden" });
    expect(await newestBooks()).toEqual([]);
    await add("5");
    expect(await newestBooks()).toHaveLength(5);
  });

  it("[014-AC5] starts with the lowest class that has books, else 1", async () => {
    expect(await firstGrade()).toBe(1);
    await add("Роман");
    await add("hidden", { grade: 2, status: "hidden" });
    expect(await firstGrade()).toBe(1);
    await add("Химия", { grade: 8 });
    await add("Математика", { grade: 5 });
    expect(await firstGrade()).toBe(5);
  });

  it("[018-AC8] gives a guest the first five books of the starting class and of no other", async () => {
    const page = async () => (await (await at("GET", "/api/main-page")(request("/x"))).json()).data;
    expect(await page()).toEqual({ shelf: [], grade: 1, empty: true, books: [] });
    for (const title of ["Ғ", "А", "Б", "В", "Г", "Д"]) await add(title, { grade: 4 });
    await add("Дигар", { grade: 9 });
    await add("Сиёҳнавис", { grade: 4, status: "draft" });
    const { grade, books } = await page();
    expect([grade, books.map((book: { title: string }) => book.title)]).toEqual([4, ["А", "Б", "В", "Г", "Ғ"]]);
    expect(books[0]).toEqual({ id: expect.any(Number), title: "А", author: "Муаллиф", year: 2024, age: 6, grade: 4, subject: null, locked: false });
  });

  it("[017-AC3] is empty until a book is published", async () => {
    await add("draft", { status: "draft" });
    await add("hidden", { status: "hidden" });
    expect(await noBooks()).toBe(true);
    await add("Роман");
    expect(await noBooks()).toBe(false);
  });
});
