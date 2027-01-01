import { expect, request } from "@playwright/test";
import { makePdf } from "../../api/test/make-pdf";
import { PASSWORD, uniqueEmail } from "./account";
import { setRole, sql } from "./db";

const ORIGIN = "http://localhost:3000";

/** A published book made through the site's own API by a new owner, so a screen test can start with it. */
export async function publishedBook(over: Partial<Record<"title" | "author" | "year" | "age" | "lang" | "grade" | "category" | "subject" | "paint", string>> & { pages?: number } = {}): Promise<{ id: number; title: string }> {
  const api = await request.newContext({ baseURL: ORIGIN, extraHTTPHeaders: { origin: ORIGIN } });
  const post = async (url: string, options: object, method: "post" | "put" = "post") => {
    const response = await api[method](url, options);
    expect(response.ok(), `${url}: ${response.status()}`).toBe(true);
    return (await response.json()).data;
  };
  const login = uniqueEmail();
  await post("/api/auth/register", { data: { firstName: "Соҳиб", lastName: "Сайт", birthDate: "1990-01-01", login, password: PASSWORD, lang: "en" } });
  await setRole(login, "owner");

  const title = over.title ?? `Китоб ${Date.now()}`;
  const { uploadId } = await post("/api/owner/books/file", { headers: { "content-type": "application/pdf" }, data: makePdf([title, ...Array.from({ length: (over.pages ?? 3) - 1 }, (_, i) => `Page ${i + 2}`)], { paint: over.paint }) });
  const [category] = await sql<{ id: number }>("select id from categories where name_en = $1", [over.category ?? "Literature"]);
  const [subject] = over.subject ? await sql<{ id: number }>("select id from subjects where name_en = $1", [over.subject]) : [];
  const { id } = await post("/api/owner/books", {
    data: { uploadId, title, author: over.author ?? "Садриддин Айнӣ", year: over.year ?? "2024", age: over.age ?? "6", lang: over.lang ?? "tg", categoryId: String(category!.id), grade: over.grade ?? "", subjectId: subject ? String(subject.id) : "" },
  });
  await post(`/api/owner/books/${id}/chapters`, { data: { chapters: [{ title: "Боби якум", startPage: 2 }] } }, "put");
  await post(`/api/owner/books/${id}/chapters`, { data: { action: "confirm" } });
  await post(`/api/owner/books/${id}/publish`, { data: { permission: true } });
  await api.dispose();
  return { id, title };
}

/** Hides every published book, so a test starts with an empty catalogue. */
export const emptyCatalogue = () => sql("update books set status = 'hidden' where status = 'published'");

/** A published book whose pages are already drawn. Chapters start on page 2 and, when it is long enough, on page 5. */
export async function readyBook(over: Parameters<typeof publishedBook>[0] = {}): Promise<{ id: number; title: string; pages: number }> {
  const pages = over.pages ?? 8;
  const book = await publishedBook({ ...over, pages });
  if (pages >= 5) await sql("insert into chapters (set_id, n, title, start_page) select set_id, 2, 'Боби дуюм', 5 from chapters where set_id = (select s.id from chapter_sets s join books b on b.current_version_id = s.version_id where b.id = $1)", [book.id]);
  await drawn(book.id, pages);
  return { ...book, pages };
}

/** Waits until the worker has drawn every page of the version readers see. */
export const drawn = (bookId: number, pages: number) =>
  expect.poll(async () => (await sql("select n from book_pages p join books b on b.current_version_id = p.version_id where b.id = $1", [bookId])).length, { timeout: 60_000 }).toBe(pages);
