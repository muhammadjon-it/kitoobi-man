# ADR-0007: Every outside service sits behind an interface with a local stand-in

- **Status:** accepted
- **Date:** 2026-12-30

## Context
SMS, e-mail, AI, voice and phone notifications need contracts and keys which the owner prepares later. The site must work on localhost before that, and tests must not spend money.

## Decision
Each service is a small interface in `src/server/ports` with a real adapter and a local one. The environment chooses. Local SMS and e-mail are written to `.data/outbox` and shown on `/dev/outbox`, a page that does not exist in production. Keys come only from environment variables, described in `docs/env.md` without values.

## Alternatives considered
- **Wait for the keys** — nothing could be shown to the owner.
- **Mock inside tests only** — the owner could not try recovery or AI on his computer.

## Consequences
Changing the SMS company means one new file. In production the site refuses to start with a local adapter, so a stand-in cannot reach real readers.
