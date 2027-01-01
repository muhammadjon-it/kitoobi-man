import { PgBoss } from "pg-boss";
import { databaseUrl } from "./prisma/address";

/** Work that must not make a page wait (ADR-0001). The worker picks it up. */
export type Job = {
  name: "book.findChapters" | "book.preparePages";
  data: { versionId: number };
  /** Old work that lets a new book go first. */
  later?: boolean;
};
export interface JobQueue {
  send(job: Job): Promise<void>;
}

let started: Promise<PgBoss> | null = null;

export function boss(): Promise<PgBoss> {
  started ??= (async () => {
    const queue = new PgBoss(databaseUrl());
    queue.on("error", () => console.error("Job queue error"));
    await queue.start();
    await queue.createQueue("book.findChapters");
    // A book of several hundred pages takes minutes to draw.
    // "short": a book waits in the queue only once.
    await queue.createQueue("book.preparePages", { policy: "short", expireInSeconds: 3 * 3600, retryLimit: 3, retryDelay: 30 });
    return queue;
  })().catch((error) => {
    started = null;
    throw error;
  });
  return started;
}

const real: JobQueue = {
  async send(job) {
    await (await boss()).send(job.name, job.data, { singletonKey: String(job.data.versionId), priority: job.later ? 0 : 1 });
  },
};

let replacement: JobQueue | null = null;
export const jobQueue = (): JobQueue => replacement ?? real;
export function setQueueForTests(queue: JobQueue | null): void {
  replacement = queue;
}
