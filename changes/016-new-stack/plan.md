---
status: approved
change: "016"
spec: changes/016-new-stack/spec.md
created: 2026-12-31
---

# 016 — Plan

## Approach
The rules already live in `src/server/<area>` apart from the screens (ADR-0006), so they are moved, not rewritten. A NestJS application in `api/` takes over the services, the routes and the worker; Next.js keeps only the screens and one small route that passes `/api/*` on to it, so addresses and cookies do not change. Prisma reads the existing PostgreSQL tables; no table changes. The move goes area by area, and the tests of parts 001, 014 and 015 must be green after each task.

## Decisions
- D1 — NestJS 12 is a separate process in `api/`, in the same npm package; the browser still calls the site's own `/api/*` (ADR-0013, proposed). Reason: one install, one set of commands, the sign-in cookie stays on one address. The passing is done by one route, `src/app/api/[...path]/route.ts`, and not by `rewrites`: tried on 31.12.2026, `rewrites` cut every body at 10 MB, the route passed 60 MB whole.
- D2 — `prisma`, `@prisma/client` and `@prisma/adapter-pg` are all pinned to 7.10.1 (ADR-0014, proposed). Reason: on 31.12.2026 `prisma` is 8.0.1 but `@prisma/client` has no version 8; 7.10.1 exists for all three.
- D3 — The ten SQL migrations become one Prisma baseline. An existing database gets it marked as applied after its tables were compared with the schema; a new one runs it.
- D4 — What Prisma cannot express stays SQL through `$queryRaw`: Tajik sorting, row and advisory locks, search by a part of a word.
- D5 — TanStack Query holds everything that comes from the server; Zustand holds only what lives in the browser and is shared by several components: the open menu, the open dialog, the book being uploaded (ADR-0015, proposed). Search filters stay in the address, form values stay in their form.
- D6 — Server pages read through the same API with the visitor's cookie and hand the result to TanStack Query, so the first view stays complete without JavaScript.
- D7 — The checks stay zod, the answers stay `{ ok, data }` / `{ ok, error }`, sessions stay as in ADR-0003. A guard reads the session, another one checks the role.
- D8 — The branch starts from `work/2026-12-31-015-design-v5-pages`.

## Contracts
- All 22 present routes keep their address, method, body and answer.
- New reading routes for what pages took straight from the database: `GET /api/me`, `/api/main-page`, `/api/dictionaries`, `/api/owner/books`, `/api/owner/books/:id`, `/api/owner/admins`, `/api/admin/birth-requests`; the same roles as the pages.
- Environment: `API_URL` (default `http://127.0.0.1:4000`), described in `docs/env.md`.

## Files
- Create: `api/` (`main.ts`, `app.module.ts`, `accounts/`, `catalog/`, `admin/`, `prisma/`, `worker.ts`), `prisma/schema.prisma`, `prisma/migrations/0_baseline`, `prisma.config.ts`, `src/data/` (`server.ts`, `queries.ts`, `provider.tsx`), `src/state/`, `e2e/016-stack.spec.ts`, `docs/adr/0013…0015`.
- Move: `src/server/**` and `src/worker/**` to `api/`.
- Delete at the end: the 22 old route files in `src/app/api`, `src/db`, `drizzle.config.ts`, the packages `drizzle-orm` and `drizzle-kit`.
- Modify: `package.json`, `scripts/dev.mjs`, `scripts/create-owner.ts`, the tests that call a route or the database directly.

## Tasks
- [ ] T1 — NestJS runs next to Next.js: one command starts all parts and names the one that failed, `/api/*` is passed on, a file over 10 MB arrives whole · AC: 016-AC4, 016-AC7 · files: api, src/app/api, scripts/dev.mjs, package.json, vitest.config.ts, docs/env.md, e2e/016-stack.spec.ts
- [ ] T2 — Prisma over the present tables: schema, baseline, a copy of the database before the first run, test databases · AC: 016-AC2 · files: prisma, prisma.config.ts, api/prisma, scripts/db.mjs, src/test
- [ ] T3 — Accounts in NestJS: sign-in, registration, recovery, profile, birth date, roles, admins · AC: 016-AC1, 016-AC2, 016-AC3 · files: api/accounts, api/admin, src/app/api
- [ ] T4 — Books in NestJS: catalogue, book, covers, upload, chapters, versions, categories, worker · AC: 016-AC1, 016-AC3, 016-AC4 · files: api/catalog, api/pdf, api/worker.ts, src/app/api
- [ ] T5 — Screens of the guest and the reader through TanStack Query, the menu in Zustand · AC: 016-AC1, 016-AC5 · files: src/data, src/state, src/app, src/ui
- [ ] T6 — Screens of the owner and the admin through TanStack Query, the upload and the dialogs in Zustand · AC: 016-AC1, 016-AC5, 016-AC6 · files: src/data, src/state, src/app/owner, src/app/admin, src/ui
- [ ] T7 — The old code and packages go away, all suites run in three browsers, the owner's database is moved over · AC: 016-AC1, 016-AC2 · files: src/db, src/server, src/app/api, package.json, drizzle.config.ts, docs/adr

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 016-AC1 | T3, T4, T5, T6, T7 | all tests of 001, 014 and 015: unit, and e2e on desktop, phone and webkit |
| 016-AC2 | T2, T3, T7 | test `[016-AC2] keeps every row and session of a database made before the move` |
| 016-AC3 | T3, T4 | test `[016-AC3] refuses direct requests to every route as before` |
| 016-AC4 | T1, T4 | e2e test `[016-AC4] keeps a file over 10 MB whole` |
| 016-AC5 | T5, T6 | e2e test `[016-AC5] offers a retry while the backend is down and recovers` |
| 016-AC6 | T6 | e2e test `[016-AC6] shows a change everywhere on the open page` |
| 016-AC7 | T1 | test `[016-AC7] starts all parts and names the one that failed` |

## Risks
- Next.js cuts large files when it passes them on by `rewrites`; D1 avoids that, and the test of 016-AC4 guards it.
- Three programs instead of two need more memory on a computer with 8 GB. T1 measures it and the number goes into the report.
- Prisma 7 is no longer the newest line. Moving to 8 is a separate change once its client is published.
- `prisma migrate dev` may offer to drop indexes it does not know. Migrations are made with `--create-only` and read before use.
- Unit tests that call Next.js route files change how they call; what they check stays.

## Log
- 2026-12-31 — created.
