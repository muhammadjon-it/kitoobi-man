// Shared set-up for tests about books: an owner, a category and an uploaded book.
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { register } from "@/server/accounts/register";
import { createSession } from "@/server/accounts/sessions";
import { createBook } from "@/server/catalog/books";
import { saveEntry } from "@/server/catalog/dictionaries";
import { SESSION_COOKIE } from "@/server/http";
import { takePdf } from "@/server/pdf/intake";
import { makePdf } from "./make-pdf";

export async function ownerCookie(): Promise<string> {
  const { userId } = await register({ firstName: "Соҳиб", lastName: "Сайт", birthDate: "1990-01-01", login: "901111111", password: "secret-pass-1", lang: "tg" });
  await getDb().update(users).set({ role: "owner" }).where(eq(users.id, userId));
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}

export async function upload(pages = 4): Promise<string> {
  const data = makePdf(Array.from({ length: pages }, (_, i) => `Page ${i + 1}`));
  return (await takePdf(new Blob([new Uint8Array(data)]).stream(), data.length)).id;
}

export async function literature(): Promise<number> {
  return (await saveEntry("categories", { nameTg: "Адабиёт", nameRu: "Литература", nameEn: "Literature" })).id;
}

export async function draftBook(over: Partial<Parameters<typeof createBook>[0]> = {}): Promise<number> {
  const categoryId = over.categoryId ?? String(await literature());
  return (await createBook({ uploadId: await upload(), title: "Китоб", author: "Муаллиф", year: "2024", lang: "tg", age: "6", grade: "", subjectId: "", ...over, categoryId })).id;
}
