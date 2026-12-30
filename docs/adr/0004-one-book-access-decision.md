# ADR-0004: One function decides whether a person may open a book

- **Status:** accepted
- **Date:** 2026-12-30

## Context
A book can be closed by status, sign-in, age (001), a parent's ban (007) and payment (006). The same answer is needed in reading, AI, tests, audio, translation, duels and clubs, and every spec asks for refusal of direct requests.

## Decision
`decideBookAccess(viewer, book, facts)` in `src/server/access` is a pure function that returns `open` or the ordered list of reasons. Every endpoint that returns anything made from a book calls `requireBookAccess()` first. Parts 003, 006 and 007 add facts and reasons to this function and nowhere else.

## Alternatives considered
- **Checks in each feature** — one forgotten check opens a paid or 18+ book.
- **Row-level security in PostgreSQL** — cannot give the person a readable reason and is hard to test.

## Consequences
A new reason works everywhere at once. A test lists all book endpoints and fails when one of them skips the check.
