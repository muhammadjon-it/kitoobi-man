// Background work: `npm run dev` starts it beside the site, `npm run worker` alone.
import { findChaptersFor } from "../server/ai/find-chapters";
import { boss, type Job } from "../server/jobs";
import { assertProductionPorts } from "../server/ports/env";

assertProductionPorts();
const queue = await boss();
// One book at a time: the computer has 8 GB of memory.
await queue.work<Job["data"]>("book.findChapters", async ([job]) => {
  await findChaptersFor(job!.data.versionId);
});
console.log("Worker is ready");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => void queue.stop().then(() => process.exit(0)));
}
