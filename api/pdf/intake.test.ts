import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makePdf } from "../test/make-pdf";
import { fileStore } from "../files/file-store";
import { takePdf } from "./intake";


const stream = (data: Buffer) => new Blob([new Uint8Array(data)]).stream();
const kept = () => readdirSync(process.env.FILE_DIR!, { recursive: true, encoding: "utf8" }).filter((name) => name.includes("."));

async function read(key: string): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of fileStore().openRead(key)) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

describe("PDF intake", () => {
  beforeEach(() => {
    vi.stubEnv("FILE_DIR", mkdtempSync(path.join(tmpdir(), "files-")));
  });
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("[001-AC33] keeps a good file with its pages and a cover from page one", async () => {
    const data = makePdf(["Alifbo", "Second page"]);
    const upload = await takePdf(stream(data), data.length);
    expect(upload.pages).toBe(2);
    expect((await read(`${upload.id}.pdf`)).equals(data)).toBe(true);
    const cover = await sharp(await read(`${upload.id}.webp`)).metadata();
    expect(cover).toMatchObject({ format: "webp", width: 480 });
  });

  it("[001-AC33] [003-AC33] draws the pages of a scanned book, not white sheets", async () => {
    const data = makePdf(["Scan"], { scan: true });
    const upload = await takePdf(stream(data), data.length);
    const { channels } = await sharp(await read(`${upload.id}.webp`)).stats();
    expect(Math.max(...channels.slice(0, 3).map(({ mean }) => mean))).toBeLessThan(20);
  });

  it("[001-AC33] takes a 60 MB file", async () => {
    const data = makePdf(["Big"], { padMb: 60 });
    expect((await takePdf(stream(data), data.length)).pages).toBe(1);
  }, 60_000);

  it("[001-AC33] names the reason for a wrong, broken, too large or cut-off file and leaves nothing behind", async () => {
    const good = makePdf(["Page"]);
    const refuse = (file: string, extra: object = {}) => ({ code: "validation", fields: { file }, ...extra });

    await expect(takePdf(stream(Buffer.from("just a text file")), null)).rejects.toMatchObject(refuse("notPdf"));
    await expect(takePdf(stream(Buffer.from("%PDF-1.7\nnothing here\n%%EOF")), null)).rejects.toMatchObject(refuse("broken"));
    await expect(takePdf(stream(good.subarray(0, good.length - 60)), null)).rejects.toMatchObject(refuse("cut"));
    await expect(takePdf(stream(good), good.length + 10)).rejects.toMatchObject(refuse("cut"));
    const broken = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(good.subarray(0, 40)));
        controller.error(new Error("connection lost"));
      },
    });
    await expect(takePdf(broken, good.length)).rejects.toMatchObject(refuse("cut"));

    vi.stubEnv("MAX_PDF_MB", "1");
    const large = makePdf(["Large"], { padMb: 2 });
    await expect(takePdf(stream(large), large.length)).rejects.toMatchObject(refuse("tooLarge", { extra: { maxMb: 1 } }));
    await expect(takePdf(stream(large), null)).rejects.toMatchObject(refuse("tooLarge"));
    expect(kept()).toEqual([]);
  });
});
