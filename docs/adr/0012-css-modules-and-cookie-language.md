# ADR-0012: The look comes from the approved design tokens in plain CSS, and the language is kept in the profile, not in the address

- **Status:** accepted
- **Date:** 2026-12-30

## Context
Design v5 is approved and has its own tokens in `kit.css`. The site has three languages; the first visit follows the browser, and the choice is remembered.

## Decision
CSS Modules with the design's variables in `src/ui/tokens.css`; no component library. next-intl without language in the URL: the order is account, cookie, browser, Tajik. Messages lie in `src/i18n/messages/<language>/<area>.json`; a test fails when a key is missing in one language.

## Alternatives considered
- **Tailwind** — the approved screens would have to be re-expressed.
- **A ready component library** — brings its own look.
- **`/ru/…` addresses** — a shared link would switch the friend's language.

## Consequences
The screens can be compared with the design one to one. Search engines see one language per page; if that matters later, it needs a new decision.
