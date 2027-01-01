// Background work: `npm run dev` starts it beside the site, `npm run worker` alone.
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { boss } from "./jobs";
import { assertProductionPorts } from "./ports/env";
import { startWork } from "./work";

assertProductionPorts();
const app = await NestFactory.createApplicationContext(AppModule, { logger: ["error", "warn"] });
const queue = await boss();
await startWork(app, queue);
console.log("Worker is ready");

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => void Promise.all([queue.stop(), app.close()]).then(() => process.exit(0)));
}
