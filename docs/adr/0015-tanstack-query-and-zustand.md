# ADR-0015: TanStack Query holds server data, Zustand holds the state of the browser

- **Status:** accepted
- **Date:** 2026-12-31

## Context
On 31.12.2026 the owner chose TanStack Query and Zustand. Screens now call the API by hand and refresh the whole page after a change.

## Decision
Everything that comes from the server lives in TanStack Query; a change invalidates the queries it touches. Zustand holds only browser state shared by several components: the open menu, the open dialog, the upload in progress. Filters stay in the address, form values in their form. Server pages fill the query cache for the first view.

## Alternatives considered
- **Server data in Zustand too** — two copies of the same data that drift apart.
- **Only server components** — a change needs a reload of the page.

## Consequences
One rule tells where each value lives. More code goes to the browser than before.
