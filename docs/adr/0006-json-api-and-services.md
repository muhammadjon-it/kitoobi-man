# ADR-0006: Screens talk to a JSON API; rules live in services

- **Status:** accepted
- **Date:** 2026-12-30

## Context
A mobile application is planned after the site. The specs demand refusal of direct requests, retry without losing input, and no double purchase.

## Decision
Rules live in `src/server/<area>` services. Thin route handlers in `src/app/api` validate input with zod, call a service and return `{ ok, data }` or `{ ok, error: { code, fields } }`. Server components call the same services for reading. Server Actions are not used.

## Alternatives considered
- **Server Actions** — less code, but the mobile application could not use them.
- **GraphQL or tRPC** — another layer to learn for one team.

## Consequences
The mobile application can use the same API. Tests call the route handlers directly, so they prove what a direct request gets. Error texts are chosen in the browser by code, in three languages.
