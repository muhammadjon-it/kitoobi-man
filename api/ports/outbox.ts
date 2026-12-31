import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { now } from "@/shared/clock";

export type OutboxMessage = { kind: "sms" | "mail"; to: string; subject?: string; text: string; at: string };

const folder = () => process.env.OUTBOX_DIR ?? path.resolve(process.cwd(), ".data/outbox");

export async function putInOutbox(message: Omit<OutboxMessage, "at">): Promise<void> {
  const at = now().toISOString();
  await mkdir(folder(), { recursive: true });
  await writeFile(path.join(folder(), `${at.replaceAll(":", "-")}-${randomUUID()}.json`), JSON.stringify({ ...message, at }), "utf8");
}

/** Newest first. */
export async function readOutbox(limit = 50): Promise<OutboxMessage[]> {
  const names = (await readdir(folder()).catch(() => [])).filter((name) => name.endsWith(".json")).sort().reverse();
  return Promise.all(names.slice(0, limit).map(async (name) => JSON.parse(await readFile(path.join(folder(), name), "utf8")) as OutboxMessage));
}
