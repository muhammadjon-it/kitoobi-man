import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/books/route";
import { getDb } from "@/db/client";
import { books, categories } from "@/db/schema";
import { literature, ownerCookie, upload } from "@/test/catalog";
import { useTestDb } from "@/test/db";
import { request } from "@/test/request";
import { register } from "../accounts/register";
import { createSession } from "../accounts/sessions";
import { SESSION_COOKIE } from "../http";
import { setQueueForTests } from "../jobs";
import { createBook } from "./books";
import { confirmChapters, saveDraft } from "./chapters";
import { saveEntry } from "./dictionaries";
import { hideBook, publishBook } from "./publish";

let uploadId = "";
let novel = 0;
let textbook = 0;
let maths = 0;
let chemistry = 0;

async function add(over: Partial<Parameters<typeof createBook>[0]>, publish = true): Promise<number> {
  const { id } = await createBook({ uploadId, title: "Китоб", author: "Муаллиф", year: "2024", lang: "tg", age: "6", categoryId: String(novel), grade: "", subjectId: "", ...over });
  await saveDraft(id, [{ title: "Якум", startPage: 1 }]);
  await confirmChapters(id);
  if (publish) await publishBook(id, true);
  return id;
}
const list = async (query: Record<string, string> = {}, cookie?: string) => (await (await GET(request(`/api/books?${new URLSearchParams(query)}`, { cookie }))).json()).data;
const titles = async (query: Record<string, string> = {}) => (await list(query)).books.map((book: { title: string }) => book.title);

describe("the catalogue", () => {
  useTestDb();
  beforeEach(async () => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
    setQueueForTests({ send: async () => {} });
    await ownerCookie();
    uploadId = await upload(1);
    novel = await literature();
    const names = (name: string) => ({ nameTg: name, nameRu: name, nameEn: name });
    textbook = (await saveEntry("categories", names("Дарсӣ"))).id;
    await getDb().update(categories).set({ textbook: true }).where(eq(categories.id, textbook));
    maths = (await saveEntry("subjects", names("Математика"))).id;
    chemistry = (await saveEntry("subjects", names("Химия"))).id;
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    setQueueForTests(null);
  });

  it("[001-AC10] lists published books by the alphabet with all their data", async () => {
    expect(await list()).toEqual({ books: [], empty: true });
    for (const title of ["Чашма", "Ҷӯра", "Ӣд", "Идона", "Ғазал", "Гул", "Дарё", "Йод", "Алифбо"]) await add({ title });
    await add({ title: "Боз", author: "О. Шуайбова", categoryId: String(textbook), grade: "4", subjectId: String(maths) });
    await add({ title: "Сиёҳнавис" }, false);

    expect(await titles()).toEqual(["Алифбо", "Боз", "Гул", "Ғазал", "Дарё", "Идона", "Ӣд", "Йод", "Чашма", "Ҷӯра"]);
    const [, book] = (await list()).books;
    expect(book).toEqual({ id: expect.any(Number), title: "Боз", author: "О. Шуайбова", year: 2024, age: 6, grade: 4, subject: { nameTg: "Математика", nameRu: "Математика", nameEn: "Математика" }, locked: false });
  });

  it("[001-AC22] marks books older than the reader with a lock", async () => {
    await add({ title: "Калон", age: "16" });
    await add({ title: "Хурд", age: "12" });
    const { userId } = await register({ firstName: "Далер", lastName: "Назаров", birthDate: `${new Date().getFullYear() - 13}-01-01`, login: "903333333", password: "secret-pass-1", lang: "tg" });
    const locks = (await list({}, `${SESSION_COOKIE}=${await createSession(userId)}`)).books.map((book: { locked: boolean }) => book.locked);
    expect(locks).toEqual([true, false]);
  });

  it("[001-AC11] finds Tajik letters by their plain pairs and ignores case", async () => {
    await add({ title: "Химия ва ҳаёт", author: "Қосим Ҷӯраев" });
    await add({ title: "Дигар 100%", author: "Каси дигар" });
    for (const q of ["химия ва хаёт", "ҲАЁТ", "  имия   ва ", "косим", "чураев"]) expect(await titles({ q }), q).toEqual(["Химия ва ҳаёт"]);
    // Signs that mean something to the database are only signs here.
    expect(await titles({ q: "%" })).toEqual(["Дигар 100%"]);
    expect(await titles({ q: "_" })).toEqual([]);
  });

  it("[001-AC12] combines search and all filters and matches the age exactly", async () => {
    const school = { categoryId: String(textbook), author: "Гурӯҳ" };
    await add({ ...school, title: "Математика", grade: "4", subjectId: String(maths) });
    await add({ ...school, title: "Математика", grade: "5", subjectId: String(maths) });
    await add({ ...school, title: "Математика", grade: "5", subjectId: String(maths), lang: "ru" });
    await add({ ...school, title: "Химия", grade: "8", subjectId: String(chemistry), age: "12" });
    await add({ title: "Ғуломон", age: "16" });

    expect(await titles({ age: "12" })).toEqual(["Химия"]);
    expect(await titles({ category: String(novel) })).toEqual(["Ғуломон"]);
    expect(await titles({ subject: String(chemistry) })).toEqual(["Химия"]);
    expect(await titles({ grade: "5" })).toHaveLength(2);
    expect(await titles({ q: "матем", category: String(textbook), grade: "5", subject: String(maths), lang: "ru", age: "6" })).toHaveLength(1);
    expect(await list({ q: "матем", grade: "8" })).toEqual({ books: [], empty: false });
  });

  it("[001-AC39] removes a hidden book from the catalogue and shows it again once published", async () => {
    const id = await add({ title: "Пинҳон" });
    await hideBook(id);
    expect(await titles()).toEqual([]);
    await publishBook(id, true);
    expect(await titles()).toEqual(["Пинҳон"]);
    expect((await getDb().select({ status: books.status }).from(books))[0]!.status).toBe("published");
  });
});
