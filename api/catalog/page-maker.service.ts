import { Injectable } from "@nestjs/common";
import { fileStore } from "../files/file-store";
import { jobQueue } from "../jobs";
import { openPdf, type Pdf } from "../pdf/reader";
import { PrismaService } from "../prisma/prisma.service";

const WIDTH = 1400;

/** Draws every page of a book ahead, so turning a page is quick and the PDF never leaves the server (003-D1). */
@Injectable()
export class PageMaker {
  constructor(private readonly prisma: PrismaService) {}

  /** Asks the worker. A queue that is down does not stop the upload: the worker looks for missing pages when it starts. */
  async request(versionId: number, later = false): Promise<void> {
    await jobQueue()
      .send({ name: "book.preparePages", data: { versionId }, later })
      .catch(() => console.error("Job queue is down"));
  }

  /** Books uploaded before this part, and work that was cut off. */
  async catchUp(): Promise<void> {
    const behind = await this.prisma.$queryRaw<{ id: number }[]>`
      select v.id from book_versions v
      where v.pages > (select count(*) from book_pages p where p.version_id = v.id)
      order by v.id desc`;
    for (const { id } of behind) await this.request(id, true);
  }

  /** The worker's job. Done pages stay, so it can be repeated at any time. */
  async make(versionId: number): Promise<void> {
    const version = await this.prisma.bookVersion.findUnique({ where: { id: versionId }, include: { pictures: { select: { n: true } } } });
    if (!version) return;
    const done = new Set(version.pictures.map(({ n }) => n));
    const missing = Array.from({ length: version.pages }, (_, i) => i + 1).filter((n) => !done.has(n));
    if (missing.length === 0) return;

    const pdf = await openPdf(new Uint8Array(await fileStore().readAll(version.fileKey)));
    let failed = 0;
    try {
      for (const n of missing) {
        try {
          await this.draw(pdf, versionId, n, version.fileKey);
        } catch (error) {
          failed++;
          console.error("Drawing a page failed:", versionId, n, error instanceof Error ? error.name : "unknown");
        }
      }
    } finally {
      await pdf.close();
    }
    // The queue repeats a job that fails.
    if (failed > 0) throw new Error(`${failed} pages of version ${versionId} were not drawn`);
  }

  private async draw(pdf: Pdf, versionId: number, n: number, fileKey: string): Promise<void> {
    const imageKey = `${fileKey.replace(/\.pdf$/, "")}-${n}.webp`;
    const picture = await pdf.image(n, WIDTH);
    await fileStore().put(imageKey, picture.data);
    const row = { imageKey, width: picture.width, height: picture.height };
    await this.prisma.bookPage.upsert({ where: { versionId_n: { versionId, n } }, create: { versionId, n, ...row }, update: row });
  }
}
