import { expect, request } from "@playwright/test";
import { makePdf } from "../../api/test/make-pdf";
import { PASSWORD, uniqueEmail } from "./account";
import { setRole, sql } from "./db";

const ORIGIN = "http://localhost:3000";

/** A published book made through the site's own API by a new owner, so a screen test can start with it. */
export async function publishedBook(over: Partial<Record<"title" | "author" | "year" | "age" | "lang" | "grade" | "category" | "subject" | "paint", string>> = {}): Promise<{ id: number; title: string }> {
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
  const { uploadId } = await post("/api/owner/books/file", { headers: { "content-type": "application/pdf" }, data: makePdf([title, "Two", "Three"], { paint: over.paint }) });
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
