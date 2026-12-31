# ADR-0013: The backend is a NestJS application, Next.js keeps the screens

- **Status:** accepted
- **Date:** 2026-12-31

## Context
On 31.12.2026 the owner chose NestJS for the backend. ADR-0001 had put screens and API into one Next.js application. Only part 001 of 13 is built, and its rules already live apart from the screens (ADR-0006).

## Decision
NestJS 12 in `api/`, its own process on 127.0.0.1:4000, in the same npm package. One route in Next.js passes `/api/*` on to it as a stream, so the browser knows one address and the session cookie of ADR-0003 stays. The worker belongs to `api/`. This replaces the "one Next.js application" part of ADR-0001; the form of the API in ADR-0006 stays.

## Alternatives considered
- **Stay with Next.js only** — fewer programs, but not what the owner wants.
- **Two packages or repositories** — two installs and shared types to publish, no gain for one team.
- **The browser calls the backend directly** — another address, so cookies and origin checks become harder.

## Consequences
Three processes run instead of two. The mobile application can use the backend without the site. `rewrites` cannot be used for it: they cut a body at 10 MB. A test sends a larger file through.
