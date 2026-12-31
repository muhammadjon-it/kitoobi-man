import { createReadStream } from "node:fs";
import { copyFile, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Readable } from "node:stream";

/** Book files live outside the web folder (ADR-0005): only routes that check access read them. */
export interface FileStore {
  /** Moves a finished file into the store. */
  take(key: string, sourcePath: string): Promise<void>;
  put(key: string, data: Buffer | string): Promise<void>;
  openRead(key: string): Readable;
  readAll(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
}

const root = () => path.resolve(process.env.FILE_DIR ?? ".data/files");

function place(key: string): string {
  if (!/^[\w-]+\.[a-z]+$/.test(key)) throw new Error("Bad file key");
  return path.join(root(), key);
}

const disk: FileStore = {
  async take(key, sourcePath) {
    await mkdir(root(), { recursive: true });
    try {
      await rename(sourcePath, place(key));
    } catch {
      // The temporary folder can be on another drive.
      await copyFile(sourcePath, place(key));
      await rm(sourcePath, { force: true });
    }
  },
  async put(key, data) {
    await mkdir(root(), { recursive: true });
    await writeFile(place(key), data);
  },
  openRead: (key) => createReadStream(place(key)),
  readAll: (key) => readFile(place(key)),
  delete: (key) => rm(place(key), { force: true }),
};

export const fileStore = (): FileStore => disk;
