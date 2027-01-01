import { ChapterFinder } from "./catalog/chapter-finder.service";
import { PageMaker } from "./catalog/page-maker.service";
import type { Job } from "./jobs";

const HOUR = 60 * 60 * 1000;

type App = { get<T>(service: new (...needs: never[]) => T): T };
type Queue = { work(name: Job["name"], handler: (jobs: { data: Job["data"] }[]) => Promise<void>): Promise<unknown> };

/** What the worker does, one book of each kind at a time: the computer has little memory. */
export async function startWork(app: App, queue: Queue): Promise<void> {
  await queue.work("book.findChapters", async ([job]) => app.get(ChapterFinder).find(job!.data.versionId));
  await queue.work("book.preparePages", async ([job]) => app.get(PageMaker).make(job!.data.versionId));
  // Again every hour: an upload while the queue was down, or a page that could not be drawn, must not wait for a restart.
  const look = () => app.get(PageMaker).catchUp();
  setInterval(() => void look().catch(() => console.error("Missing pages could not be looked for")), HOUR);
  await look();
}
