import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";

/** The backend without an address yet: `main.ts` starts it for the site, the tests start their own. */
export async function createApp(): Promise<NestExpressApplication> {
  // Routes read their bodies themselves: JSON after the guard, a book as a stream.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false, logger: ["error", "warn"] });
  app.disable("x-powered-by");
  app.enableShutdownHooks();
  return app;
}
