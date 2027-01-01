import { randomUUID } from "node:crypto";
import { createWriteStream } from "node:fs";
import { open, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { once } from "node:events";
import { finished } from "node:stream/promises";
import { AppError } from "../common/errors";
import { fileStore } from "../files/file-store";
import { openPdf } from "./reader";

export const maxPdfMb = () => Number(process.env.MAX_PDF_MB) || 100;
const COVER_WIDTH = 480;

const refuse = (reason: "notPdf" | "broken" | "tooLarge" | "cut", extra?: Record<string, unknown>) => new AppError("validation", { file: reason }, extra);
const tooLarge = () => refuse("tooLarge", { maxMb: maxPdfMb() });

async function save(body: AsyncIterable<Uint8Array>, file: string): Promise<number> {
  const limit = maxPdfMb() * 1024 * 1024;
  const output = createWriteStream(file);
  const done = finished(output);
  done.catch(() => {});
  let size = 0;
  try {
    for await (const chunk of body) {
      size += chunk.byteLength;
      if (size > limit) throw tooLarge();
      if (!output.write(chunk)) await once(output, "drain");
    }
    output.end();
    await done;
    return size;
  } catch (error) {
    output.destroy();
    await done.catch(() => {});
    throw error instanceof AppError ? error : refuse("cut");
  }
}

async function checkShape(file: string, size: number): Promise<void> {
  const handle = await open(file, "r");
  try {
    const head = Buffer.alloc(5);
    await handle.read(head, 0, 5, 0);
    if (head.toString() !== "%PDF-") throw refuse("notPdf");
    const tail = Buffer.alloc(Math.min(2048, size));
    await handle.read(tail, 0, tail.length, size - tail.length);
    if (!tail.includes("%%EOF")) throw refuse("cut");
  } finally {
    await handle.close();
  }
}

export type Upload = { id: string; pages: number };

/** Streams an uploaded PDF to disk, checks it and keeps it with its cover. Keeps nothing after a failure. */
export async function takePdf(body: AsyncIterable<Uint8Array>, declaredSize: number | null): Promise<Upload> {
  if (declaredSize !== null && declaredSize > maxPdfMb() * 1024 * 1024) throw tooLarge();
  const id = randomUUID();
  const temporary = path.join(tmpdir(), `kitobi-${id}.pdf`);
  try {
    const size = await save(body, temporary);
    if (declaredSize !== null && size < declaredSize) throw refuse("cut");
    await checkShape(temporary, size);

    let cover: Buffer;
    let pages: number;
    try {
      const pdf = await openPdf(new Uint8Array(await readFile(temporary)));
      try {
        await pdf.check();
        cover = (await pdf.image(1, COVER_WIDTH)).data;
        pages = pdf.pages;
      } finally {
        await pdf.close();
      }
    } catch {
      throw refuse("broken");
    }

    await fileStore().put(`${id}.webp`, cover);
    await fileStore().put(`${id}.json`, JSON.stringify({ pages }));
    await fileStore().take(`${id}.pdf`, temporary);
    return { id, pages };
  } finally {
    await rm(temporary, { force: true });
  }
}
