---
status: approved
change: "018"
spec: changes/018-login-first/spec.md
created: 2027-01-01
---

# 018 — Plan

## Approach
The server closes the book routes to everyone who is not signed in. The pages send a guest to the main page with the wanted address in `next`, and the main page opens one window with the existing sign-in and registration forms. Every link of the main page that leads inside is one small component: an ordinary link to `/login?next=…` that opens the window instead when scripts are there. The layout changes use the parts the site already has.

## Decisions
- D1 — The window reuses `LoginForm` and `RegisterForm`; the pages `/login` and `/register` stay for letters, for old links and for a browser without scripts. Reason: one form, one set of rules.
- D2 — The state of the window lives in the Zustand store beside the other dialogs (ADR-0015): `{ name: "sign-in", tab, next, title? }`.
- D3 — `signedInOr(next)` on the server is the one way a page is closed: it redirects to `/?next=…`. `next` always goes through `safeNext`. Without scripts a `<noscript>` refresh leads on to `/login?next=…`.
- D4 — The list, the page of a book, the chapters, the dictionaries and reading get `@Needs("user")`. `GET /api/main-page` also returns the first books of the starting class, so the main page needs no closed route. Covers of published books stay open, because the main page shows them.
- D5 — The bar at the bottom of a phone is part of `Shell`; the other sections (owner, admins, language, sign out) stay in the menu.
- D6 — "Continue" is read from `GET /api/me/books`, which already knows the last book; no new route.
- D7 — No new package, no new table, no new ADR.

## Contracts
- `GET /api/books`, `/api/books/:id`, `/api/books/:id/read`, `/api/books/:id/pages/:n`, `/api/dictionaries` without a session: 401 `auth_required`.
- `GET /api/main-page`: `{ shelf, grade, empty, books }`, `books` — up to five cards of the class `grade`.
- `/?next=<own path>` — the main page with the window open.

## Files
- Create: `src/ui/sign-in-window.tsx`, `src/ui/guest-link.tsx`, `src/ui/tab-bar.tsx`, `src/ui/continue-card.tsx`, `e2e/018-login-first.spec.ts`.
- Modify: `api/catalog/*.controller.ts`, `api/catalog/catalogue.service.ts`, `api/reading/reading.controller.ts`, `src/data/server.tsx`, `src/state/ui.ts`, `src/app/page.tsx` and the closed pages, `src/ui/main-*.tsx`, `src/ui/grade-picker.tsx`, `src/ui/dialog.tsx`, `src/ui/shell.tsx`, `src/ui/catalogue.tsx`, `src/ui/catalog-filters.tsx`, their CSS, `src/i18n/messages/*`, and the older tests of the criteria the spec replaces.

## Tasks
- [x] T1 — The server refuses the book routes without a session; the main page gets its books from its own route · AC: 018-AC8 · files: api/catalog, api/reading
- [ ] T2 — The window with its two tabs, its errors, closing and the way on after it · AC: 018-AC3, 018-AC4, 018-AC5, 018-AC6 · files: src/ui/sign-in-window.tsx, src/ui/dialog.tsx, src/state/ui.ts, src/app/(auth)
- [ ] T3 — Every way inside opens the window: links and search of the main page, direct addresses, no scripts · AC: 018-AC1, 018-AC2, 018-AC7, 018-AC9 · files: src/ui/guest-link.tsx, src/ui/main-page.tsx, src/ui/grade-picker.tsx, src/data/server.tsx, src/app
- [ ] T4 — The header and the search of the main page, the bar of a phone · AC: 018-AC10, 018-AC11 · files: src/ui/main-header.tsx, src/ui/main-page.module.css, src/ui/shell.tsx, src/ui/tab-bar.tsx
- [ ] T5 — The catalogue: continue, classes in a row, "Filter" on a phone · AC: 018-AC12, 018-AC13 · files: src/ui/catalogue.tsx, src/ui/catalog-filters.tsx, src/ui/continue-card.tsx
- [ ] T6 — Three languages, 360 px, pictures beside the design, all suites in three browsers · AC: 018-AC14 · files: src/i18n/messages, e2e

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 018-AC1 | T3 | e2e `[018-AC1] opens the window from every way inside on the main page` |
| 018-AC2 | T3 | e2e `[018-AC2] searches after signing in` |
| 018-AC3 | T2 | e2e `[018-AC3] opens what the guest wanted after signing in and after registering` |
| 018-AC4 | T2 | e2e `[018-AC4] switches between signing in and registering and keeps the aim` |
| 018-AC5 | T2 | e2e `[018-AC5] says what is wrong inside the window and keeps what was typed` |
| 018-AC6 | T2 | e2e `[018-AC6] closes with the cross, Escape and a press beside it` |
| 018-AC7 | T3 | e2e `[018-AC7] shows the window for a direct address and then that page` |
| 018-AC8 | T1 | test `[018-AC8] refuses every book route without a session` |
| 018-AC9 | T3 | e2e `[018-AC9] leads to the sign-in page without scripts` |
| 018-AC10 | T4 | e2e `[018-AC10] keeps the sign-in button and the search in place`; screenshot |
| 018-AC11 | T4 | e2e `[018-AC11] shows the bar on a phone but not while reading`; screenshot |
| 018-AC12 | T5 | e2e `[018-AC12] offers to go on with the last book`; screenshot |
| 018-AC13 | T5 | e2e `[018-AC13] chooses a class from the row and the rest under "Filter"`; screenshot |
| 018-AC14 | T6 | e2e `[018-AC14] speaks three languages and stays inside the screen` |

## Risks
- Many older tests walk the catalogue as a guest. They sign in first now; each changed test is named in the report.
- A signed-in page in the browser's cache after signing out: signing out already reloads the site and the offline copies are kept per person (003); this is checked again in T3.

## Log
- 2027-01-01 — created.
