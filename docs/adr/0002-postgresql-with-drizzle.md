# ADR-0002: Data lives in PostgreSQL 18, accessed through Drizzle ORM, in a cluster that belongs to the project

- **Status:** accepted, Drizzle replaced by ADR-0014
- **Date:** 2026-12-30

## Context
The data is relational and needs transactions (limits, points, purchases), Tajik sorting and search by a part of a word. PostgreSQL 18.1 is already installed on the owner's computer, but its administrator password is his.

## Decision
PostgreSQL 18 with `pg_trgm` and the ICU collation `tg-x-icu`; schema and queries through Drizzle ORM, SQL migrations in `src/db/migrations`. On localhost `npm run db:start` creates and starts a separate cluster in `.data/pg` on port 5439 with the installed binaries, listening on 127.0.0.1 only, so nobody needs the system password. Tests run on the same real PostgreSQL, one database per test worker.

## Alternatives considered
- **Prisma** — on 30.12.2026 `prisma` is 8.0.1 while `@prisma/client` is 7.10.1; raw SQL for ranking and search is also clumsier.
- **SQLite** — weak for parallel writes and has no Tajik collation.
- **In-memory PGlite for tests** — tests would run on another engine than the site.
- **Docker** — its service is off on this computer and costs memory.

## Consequences
Checked on this computer: a private cluster starts without a password, sorts Tajik letters correctly and finds words by similarity. `.data/` is ignored by git and is the thing to back up.
