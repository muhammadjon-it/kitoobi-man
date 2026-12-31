---
status: approved
change: "014"
spec: changes/014-main-page/spec.md
created: 2026-12-31
---

# 014 — Plan

## Approach
The catalogue moves from `/` to `/catalog` without any change in its rules, and `/` becomes the guest's main page from design v5 (`Main`, `PhoneHome`). The page is rendered on the server with its first class already in it; only the class choice needs scripts. It has its own blue header instead of the sidebar. The search is a plain form that opens `/catalog?q=…`, so it works before the scripts arrive. Colours, sizes and covers are taken from `changes/001-login-catalog/design-v5`.

## Decisions
- D1 — `/` sends a signed-in person, and every address with a known catalogue filter, to `/catalog` with the same query. Reason: one address per page, and shared links of part 001 keep working.
- D2 — The sample covers are the ones we drew for design v5, copied to `public/covers` (seven WebP files, 25–45 KB each). They have an empty text for screen readers and a visible caption. Reason: nobody takes them for books that can be read.
- D3 — Real covers replace the samples at 5 published books, all at once, never mixed. Reason: a shelf with one or two books looks broken, and a mix would mislead.
- D4 — The class list uses the present `GET /api/books?grade=n` and `BookCard`; no new API.
- D5 — No new package and no animation. No new ADR: nothing here is hard to reverse.

## Contracts
- `newestBooks(viewer, limit): Promise<Card[]>` — published only, newest first.
- `firstGrade(): Promise<number>` — the lowest grade that has a published book, else 1.
- Addresses: `/` (guest only), `/catalog?q&category&grade&subject&lang&age`.

## Files
- Create: `src/app/catalog/page.tsx`, `src/server/catalog/main-page.ts`, `src/server/catalog/main-page.test.ts`, `src/ui/main-page.tsx`, `src/ui/main-page.module.css`, `src/ui/grade-picker.tsx`, `public/covers/`, `src/i18n/messages/*/main.json`, `e2e/014-main.spec.ts`.
- Modify: `src/app/page.tsx`, `src/i18n/load-messages.ts`, `src/ui/catalogue.tsx`, links to the catalogue in `src/ui/shell.tsx`, `src/ui/no-access.tsx`, `src/app/not-found.tsx`, `src/app/books/[id]`, `src/app/(auth)/register/register-form.tsx`; the tests of part 001 that open the catalogue at `/`.

## Tasks
- [x] T1 — Move the catalogue to `/catalog`, send signed-in people and old filter links there, and point the links and the tests of part 001 to it · AC: 014-AC8, 014-AC9 · files: src/app/catalog/page.tsx, src/app/page.tsx, src/ui/catalogue.tsx, src/ui/shell.tsx, src/ui/no-access.tsx, src/app/not-found.tsx, src/app/books/[id]/page.tsx, src/app/books/[id]/not-found.tsx, src/app/(auth)/register/register-form.tsx, e2e/014-main.spec.ts, e2e/001-catalog.spec.ts, e2e/001-early.spec.ts, e2e/001-owner.spec.ts, e2e/001-walk.spec.ts, e2e/001-failure.spec.ts
- [ ] T2 — Build the blue top of the main page: header, title, search and the shelf with real or sample covers · AC: 014-AC2, 014-AC3, 014-AC4 · files: src/app/page.tsx, src/server/catalog/main-page.ts, src/server/catalog/main-page.test.ts, src/ui/main-page.tsx, src/ui/main-page.module.css, public/covers, src/i18n/load-messages.ts, src/i18n/messages, e2e/014-main.spec.ts
- [ ] T3 — Add the class choice with its books, its empty state and a retry · AC: 014-AC5, 014-AC6, 014-AC7 · files: src/ui/grade-picker.tsx, src/ui/main-page.tsx, src/server/catalog/main-page.ts, src/server/catalog/main-page.test.ts, e2e/014-main.spec.ts
- [ ] T4 — Add the invitation to register and the footer, then walk the whole page in three languages at 360 px and on a computer and compare it with the design · AC: 014-AC1, 014-AC10, 014-AC11 · files: src/ui/main-page.tsx, src/ui/main-page.module.css, src/i18n/messages, e2e/014-main.spec.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 014-AC1 | T4 | e2e test `[014-AC1] shows a guest the title, search, shelf, classes, invitation, language and links` and screenshots on a computer and a phone |
| 014-AC2 | T2 | e2e test `[014-AC2] opens the catalogue with the typed search, or all of it when nothing is typed` |
| 014-AC3 | T2 | integration test `[014-AC3] takes the seven newest published books and no drafts or hidden ones`, e2e test `[014-AC3] opens the book of a cover on the shelf` |
| 014-AC4 | T2 | e2e test `[014-AC4] shows sample covers with a caption and no links while there are fewer than five books` |
| 014-AC5 | T3 | integration test `[014-AC5] starts with the lowest class that has books, else 1`, e2e test `[014-AC5] shows up to five books of the chosen class and leads to the catalogue of that class` |
| 014-AC6 | T3 | e2e test `[014-AC6] says that books of an empty class are being added` |
| 014-AC7 | T3 | e2e test `[014-AC7] keeps the chosen class and retries when its books did not load` |
| 014-AC8 | T1 | e2e test `[014-AC8] takes a signed-in person to the catalogue, or back to the page they came from` |
| 014-AC9 | T1 | e2e test `[014-AC9] opens an old catalogue link with the same search and filters` |
| 014-AC10 | T4 | e2e test `[014-AC10] speaks three languages and has no sideways scroll at 360 px and on a computer` |
| 014-AC11 | T4 | e2e test `[014-AC11] leads to registration and to sign-in` |

## Risks
- The tests of part 001 open the catalogue at `/`. Only their address changes in T1, not what they check.
- Real covers can have other proportions than ours. The shelf cuts every cover to one shape, as the catalogue does.
- Part 001 is not verified yet. `/aw:verify 001` stays possible: its work is unchanged on its own branch and in `main`.

## Log
- 2026-12-31 — created.
