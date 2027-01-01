// Shared set-up for tests about books: an owner, a category and an uploaded book.
import sharp from "sharp";
import { SESSION_COOKIE } from "../common/cookies";
import { takePdf } from "../pdf/intake";
import { makePdf } from "./make-pdf";
import { ChaptersService } from "../catalog/chapters.service";
import { PageMaker } from "../catalog/page-maker.service";
import { VersionsService } from "../catalog/versions.service";
import { service } from "./app";
import { confirmChapters, createBook, createSession, publishBook, register, saveDraft, saveEntry, setRole } from "./services";

export async function ownerCookie(): Promise<string> {
  const { userId } = await register({ firstName: "Соҳиб", lastName: "Сайт", birthDate: "1990-01-01", login: "901111111", password: "secret-pass-1", lang: "tg" });
  await setRole(userId, "owner");
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}

/** How red a page is, 0 to 255: each page of a test book is a little redder than the one before. */
export const redOf = async (picture: Buffer): Promise<number> => Math.round((await sharp(picture).stats()).channels[0]!.mean);

export async function upload(pages = 4): Promise<string> {
  const names = Array.from({ length: pages }, (_, i) => `Page ${i + 1}`);
  const data = makePdf(names, { paint: names.map((_, i) => `${(i + 1) / pages} 1 1`) });
  return (await takePdf(new Blob([new Uint8Array(data)]).stream(), data.length)).id;
}

export async function literature(): Promise<number> {
  return (await saveEntry("categories", { nameTg: "Адабиёт", nameRu: "Литература", nameEn: "Literature" })).id;
}

export async function draftBook(over: Partial<Parameters<typeof createBook>[0]> = {}): Promise<number> {
  const categoryId = over.categoryId ?? String(await literature());
  return (await createBook({ uploadId: await upload(), title: "Китоб", author: "Муаллиф", year: "2024", lang: "tg", age: "6", grade: "", subjectId: "", ...over, categoryId })).id;
}

export const addVersion = (bookId: number, uploadId: string, note = "Тағйирот") => service(VersionsService).add(bookId, { uploadId, note });

/** A published book with the pictures of its pages, ready to read. The first chapter starts on page 1, the second on page 3. */
export async function readyBook(over: Partial<Parameters<typeof createBook>[0]> & { pages?: number } = {}): Promise<{ id: number; versionId: number }> {
  const { pages = 4, ...data } = over;
  const id = await draftBook({ ...data, uploadId: await upload(pages) });
  await confirmNewest(id);
  await publishBook(id, true);
  return { id, versionId: await drawPages(id) };
}

/** The chapters of the newest version, which makes it the one readers see. */
export async function confirmNewest(bookId: number): Promise<void> {
  await saveDraft(bookId, [{ title: "Якум", startPage: 1 }, { title: "Дуюм", startPage: 3 }]);
  await confirmChapters(bookId);
}

/** Does the worker's work for the newest version and gives its id. */
export async function drawPages(bookId: number): Promise<number> {
  const { id } = await service(ChaptersService).latestVersion(bookId);
  await service(PageMaker).make(id);
  return id;
}

let phone = 902000000;
export async function readerCookie(birthDate = "2000-01-01"): Promise<string> {
  const { userId } = await register({ firstName: "Али", lastName: "Раҳимов", birthDate, login: String(++phone), password: "secret-pass-1", lang: "tg" });
  return `${SESSION_COOKIE}=${await createSession(userId)}`;
}
