// Background work: `npm run dev` starts it beside the site, `npm run worker` alone.
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ChapterFinder } from "./catalog/chapter-finder.service";
import { PageMaker } from "./catalog/page-maker.service";
import { boss, type Job } from "./jobs";
import { assertProductionPorts } from "./ports/env";

assertProductionPorts();
const app = await NestFactory.createApplicationContext(AppModule, { logger: ["error", "warn"] });
const queue = await boss();
// One book at a time: the computer has 8 GB of memory.
await queue.work<Job["data"]>("book.findChapters", async ([job]) => {
  await app.get(ChapterFinder).find(job!.data.versionId);
});
await queue.work<Job["data"]>("book.preparePages", async ([job]) => {
  await app.get(PageMaker).make(job!.data.versionId);
});
await app.get(PageMaker).catchUp();
console.log("Worker is ready");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => void Promise.all([queue.stop(), app.close()]).then(() => process.exit(0)));
}
