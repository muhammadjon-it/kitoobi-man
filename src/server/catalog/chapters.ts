import { and, asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookVersions, books, chapterSets, chapters } from "@/db/schema";
import { now } from "../clock";
import { AppError } from "../errors";

export type Chapter = { title: string; startPage: number };

/** The newest version: the one the owner works on. */
export async function latestVersion(bookId: number) {
  const [version] =
    Number.isInteger(bookId) && bookId > 0 && bookId < 2 ** 31
      ? await getDb().select().from(bookVersions).where(eq(bookVersions.bookId, bookId)).orderBy(desc(bookVersions.n)).limit(1)
      : [];
  if (!version) throw new AppError("not_found");
  return version;
}

const listOf = (versionId: number, status: "draft" | "confirmed") =>
  getDb()
    .select({ title: chapters.title, startPage: chapters.startPage })
    .from(chapters)
    .innerJoin(chapterSets, eq(chapterSets.id, chapters.setId))
    .where(and(eq(chapterSets.versionId, versionId), eq(chapterSets.status, status)))
    .orderBy(asc(chapters.n));

async function setOf(versionId: number, status: "draft" | "confirmed") {
  const [set] = await getDb()
    .select({ id: chapterSets.id })
    .from(chapterSets)
    .where(and(eq(chapterSets.versionId, versionId), eq(chapterSets.status, status)));
  return set;
}

/** What readers see: the confirmed chapters of the current version (D8). */
export async function readerChapters(bookId: number): Promise<Chapter[]> {
  const [book] = await getDb().select({ versionId: books.currentVersionId }).from(books).where(eq(books.id, bookId));
  return book?.versionId ? listOf(book.versionId, "confirmed") : [];
}

export async function editorChapters(bookId: number) {
  const version = await latestVersion(bookId);
  const draft = await setOf(version.id, "draft");
  return {
    state: version.chaptersState,
    pages: version.pages,
    chapters: await listOf(version.id, draft ? "draft" : "confirmed"),
    confirmed: !draft && !!(await setOf(version.id, "confirmed")),
  };
}

export async function saveDraft(bookId: number, input: unknown): Promise<void> {
  const version = await latestVersion(bookId);
  if (!Array.isArray(input) || input.length > 500) throw new AppError("validation", { chapters: "invalid" });
  const fields: Record<string, string> = {};
  const list = input.map((item, index) => {
    const { title, startPage } = (item ?? {}) as Record<string, unknown>;
    const clean = typeof title === "string" ? title.trim().replace(/\s+/g, " ") : "";
    const page = Number(startPage);
    if (!clean || clean.length > 200) fields[index] = "title";
    else if (!Number.isInteger(page) || page < 1 || page > version.pages) fields[index] = "page";
    return { title: clean, startPage: page };
  });
  if (Object.keys(fields).length > 0) throw new AppError("validation", fields);
  list.sort((a, b) => a.startPage - b.startPage);

  await getDb().transaction(async (tx) => {
    await tx.delete(chapterSets).where(and(eq(chapterSets.versionId, version.id), eq(chapterSets.status, "draft")));
    const [set] = await tx.insert(chapterSets).values({ versionId: version.id, status: "draft" }).returning({ id: chapterSets.id });
    if (list.length > 0) await tx.insert(chapters).values(list.map((chapter, i) => ({ setId: set!.id, n: i + 1, ...chapter })));
  });
}

/** Readers get the draft, and the newest version becomes the current one (AC36, AC40). */
export async function confirmChapters(bookId: number): Promise<void> {
  const version = await latestVersion(bookId);
  const draft = await setOf(version.id, "draft");
  if (!draft) {
    if (await setOf(version.id, "confirmed")) return;
    throw new AppError("validation", { chapters: "required" });
  }
  if ((await listOf(version.id, "draft")).length === 0) throw new AppError("validation", { chapters: "required" });

  await getDb().transaction(async (tx) => {
    await tx.delete(chapterSets).where(and(eq(chapterSets.versionId, version.id), eq(chapterSets.status, "confirmed")));
    await tx.update(chapterSets).set({ status: "confirmed" }).where(eq(chapterSets.id, draft.id));
    if (!version.confirmedAt) await tx.update(bookVersions).set({ confirmedAt: now() }).where(eq(bookVersions.id, version.id));
    await tx.update(books).set({ currentVersionId: version.id }).where(eq(books.id, bookId));
  });
}
