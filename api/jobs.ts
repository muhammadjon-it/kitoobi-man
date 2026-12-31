import { PgBoss } from "pg-boss";
import { databaseUrl } from "./prisma/address";

/** Work that must not make a page wait (ADR-0001). The worker picks it up. */
export type Job = { name: "book.findChapters"; data: { versionId: number } };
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
    return queue;
  })().catch((error) => {
    started = null;
    throw error;
  });
  return started;
}

const real: JobQueue = {
  async send(job) {
    await (await boss()).send(job.name, job.data);
  },
};

let replacement: JobQueue | null = null;
export const jobQueue = (): JobQueue => replacement ?? real;
export function setQueueForTests(queue: JobQueue | null): void {
  replacement = queue;
}
