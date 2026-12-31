// The real backend for a test: its own address, and one database per test worker (ADR-0002).
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Type } from "@nestjs/common";
import { afterAll, beforeAll, beforeEach, vi } from "vitest";
import { createApp } from "../app";
import { ensureDatabase } from "../prisma/ensure";
import { PrismaService } from "../prisma/prisma.service";

const base = process.env.TEST_DATABASE_SERVER ?? "postgres://kitobi@127.0.0.1:5439";
let app: NestExpressApplication;

async function start(): Promise<NestExpressApplication> {
  const started = await createApp();
  await started.listen(0, "127.0.0.1");
  return started;
}

/** Each test begins with empty tables. */
export function useApp(): void {
  beforeAll(async () => {
    process.env.DATABASE_URL = `${base}/kitobi_test_${process.env.VITEST_POOL_ID ?? "1"}`;
    await ensureDatabase(process.env.DATABASE_URL, { backup: false });
    app = await start();
  });
  beforeEach(async () => {
    await db().$executeRaw`
      do $$
      declare names text;
      begin
        select string_agg(format('%I', tablename), ', ') into names from pg_tables where schemaname = 'public' and tablename <> '_prisma_migrations';
        execute 'truncate table ' || names || ' restart identity cascade';
      end $$`;
  });
  afterAll(() => app.close());
}

export const service = <T>(type: Type<T>): T => app.get(type);
export const db = () => service(PrismaService);

/** Runs a piece of a test on a backend whose database does not answer. */
export async function withoutDatabase(work: () => Promise<void>): Promise<void> {
  const [healthy, url] = [app, process.env.DATABASE_URL!];
  vi.stubEnv("DATABASE_URL", "postgres://nobody@127.0.0.1:1/none");
  app = await start();
  try {
    await work();
  } finally {
    await app.close();
    app = healthy;
    vi.stubEnv("DATABASE_URL", url);
  }
}

type Context = { params: Promise<{ id: string }> };

/** Calls one route over HTTP as the site does; `:id` comes from the context. */
export const at =
  (method: string, address: string) =>
  async (request: Request, context?: Context): Promise<Response> => {
    const id = (await context?.params)?.id ?? "";
    const headers = new Headers(request.headers);
    headers.set("x-forwarded-host", request.headers.get("host") ?? "");
    headers.delete("host");
    headers.delete("content-length");
    const { port } = app.getHttpServer().address() as { port: number };
    const url = `http://127.0.0.1:${port}${address.replace(":id", encodeURIComponent(id))}${new URL(request.url).search}`;
    return fetch(url, { method, headers, body: method === "GET" ? undefined : await request.arrayBuffer(), redirect: "manual" });
  };

type Layer = { route?: { path: string; methods: Record<string, boolean> } };

/** Every address the backend answers, read from the running server, so a new route cannot be forgotten. */
export const allRoutes = (): { method: string; path: string }[] =>
  (app.getHttpAdapter().getInstance() as { router: { stack: Layer[] } }).router.stack.flatMap(({ route }) =>
    route ? Object.keys(route.methods).map((method) => ({ method: method.toUpperCase(), path: route.path })) : [],
  );
