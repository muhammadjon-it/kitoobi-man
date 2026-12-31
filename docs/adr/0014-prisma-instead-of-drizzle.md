# ADR-0014: PostgreSQL is accessed through Prisma 7

- **Status:** accepted
- **Date:** 2026-12-31

## Context
On 31.12.2026 the owner chose Prisma. ADR-0002 had rejected it because the versions of its parts did not match: `prisma` is 8.0.1, `@prisma/client` is 7.10.1. All parts exist in 7.10.1.

## Decision
`prisma`, `@prisma/client` and `@prisma/adapter-pg` pinned to exactly 7.10.1. The present tables become one baseline migration; no data moves. Tajik sorting, locks and search by a part of a word stay SQL through `$queryRaw`. PostgreSQL 18 and its private cluster from ADR-0002 stay; only its choice of Drizzle is replaced.

## Alternatives considered
- **Keep Drizzle** — works today, but not what the owner wants.
- **Prisma 8** — its client is not published yet.

## Consequences
Indexes that Prisma cannot describe live only in SQL migrations, so every generated migration is read before use. Prisma 8 will be a separate change.
