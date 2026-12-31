# ADR-0001: The site is one Next.js application in TypeScript plus one background worker

- **Status:** accepted, one application replaced by ADR-0013
- **Date:** 2026-12-30

## Context
The project is new, one person owns it, and it must run on his Windows computer (8 GB RAM) as well as on a server later. The site has pages for guests (catalogue), closed pages, file uploads up to tens of MB and slow work (PDF pages, AI, voice).

## Decision
One npm package: Next.js 16 (App Router), React 19, TypeScript, Node.js 24. Slow and scheduled work runs in a second process, `npm run worker`, from the same code. There is no `proxy.ts`: when it exists, Next.js buffers request bodies and silently cuts them at 10 MB, which would damage uploaded books.

## Alternatives considered
- **Separate front end and API server** — two projects to run and deploy, no gain for one team.
- **Vite SPA + API** — the catalogue would not be readable by search engines without extra work.
- **Do slow work inside web requests** — a 150-page book takes minutes to prepare; the request would time out.

## Consequences
One command set and one language everywhere. Two processes must run (`dev` starts both). Rights are checked in the server code of every request, never in a proxy.
