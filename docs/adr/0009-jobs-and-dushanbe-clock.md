# ADR-0009: Background jobs run on pg-boss, and one clock module knows the Dushanbe day

- **Status:** accepted
- **Date:** 2026-12-30

## Context
The specs contain daily limits from 00:00, weekly reports on Monday 9:00, reminders at a chosen hour, 30-day access and page preparation, all in Dushanbe time.

## Decision
pg-boss keeps jobs and schedules in the same PostgreSQL (`tz: 'Asia/Dushanbe'`). `src/server/clock.ts` is the only place that reads the time and turns it into a Dushanbe day, week or month; tests set the time through it. Rights that depend on time are computed on each request; jobs only send messages and prepare files.

## Alternatives considered
- **Redis with BullMQ** — one more server.
- **System cron** — different on Windows and Linux, no retries.
- **setInterval in the web process** — lost on restart, doubled with two processes.

## Consequences
A late or stopped worker can delay a notification but can never open a closed book. Jobs must be safe to run twice.
