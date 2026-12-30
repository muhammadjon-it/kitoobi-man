import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { bookVersions, chapterSets, chapters } from "@/db/schema";
import { fileStore } from "../files/file-store";
import { jobQueue } from "../jobs";
import { openPdf } from "../pdf/reader";
import { pageTexts } from "../pdf/text";
import { ai, type FoundChapter } from "../ports/ai";

type State = (typeof bookVersions.$inferSelect)["chaptersState"];
const setState = (versionId: number, chaptersState: State) => getDb().update(bookVersions).set({ chaptersState }).where(eq(bookVersions.id, versionId));

/** Asks the worker for chapters, after an upload or when the owner retries. */
export async function requestChapters(versionId: number): Promise<void> {
  await setState(versionId, "waiting");
  try {
    await jobQueue().send({ name: "book.findChapters", data: { versionId } });
  } catch {
    console.error("Job queue is down");
    await setState(versionId, "failed");
  }
}

/** Every chapter starts on a page of the book, later than the one before (D10). */
function accept(found: FoundChapter[], pages: number): FoundChapter[] {
  const clean = found.map(({ title, startPage }) => ({ title: title.trim().replace(/\s+/g, " ").slice(0, 200), startPage }));
  const good = clean.every(({ title, startPage }, i) => title && Number.isInteger(startPage) && startPage >= 1 && startPage <= pages && (i === 0 || startPage > clean[i - 1]!.startPage));
  return good ? clean : [];
}

async function readPages(fileKey: string): Promise<string[]> {
  const chunks: Buffer[] = [];
  for await (const chunk of fileStore().openRead(fileKey)) chunks.push(chunk as Buffer);
  const pdf = await openPdf(new Uint8Array(Buffer.concat(chunks)));
  try {
    return await pageTexts(pdf);
  } finally {
    await pdf.close();
  }
}

/** The worker's job. It never touches chapters that already exist, such as ones the owner typed meanwhile. */
export async function findChaptersFor(versionId: number): Promise<void> {
  const [version] = await getDb().select().from(bookVersions).where(eq(bookVersions.id, versionId));
  if (!version) return;
  let found: FoundChapter[];
  try {
    const pages = await readPages(version.fileKey);
    found = accept(await ai().findChapters(pages), pages.length);
  } catch (error) {
    console.error("Finding chapters failed:", versionId, error instanceof Error ? error.name : "unknown");
    await setState(versionId, "failed");
    return;
  }
  if (found.length === 0) {
    await setState(versionId, "nothing");
    return;
  }
  await getDb().transaction(async (tx) => {
    const [existing] = await tx.select({ id: chapterSets.id }).from(chapterSets).where(eq(chapterSets.versionId, versionId)).limit(1);
    if (!existing) {
      const [set] = await tx.insert(chapterSets).values({ versionId, status: "draft" }).returning({ id: chapterSets.id });
      await tx.insert(chapters).values(found.map((chapter, i) => ({ setId: set!.id, n: i + 1, ...chapter })));
    }
    await tx.update(bookVersions).set({ chaptersState: "found" }).where(eq(bookVersions.id, versionId));
  });
}
