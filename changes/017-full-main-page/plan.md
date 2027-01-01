---
status: approved
change: "017"
spec: changes/017-full-main-page/spec.md
created: 2026-12-31
---

# 017 — Plan

## Approach
The main page of 014 already has the header, the search, the shelf, the classes and the end of design v5. The missing sections are added between them from `Main.dc.html`, `PhoneHome.dc.html` and `kit.css`, with the same sizes, colours and texts. Everything is written on the server; only four small parts need scripts: the classes, the test squares, the ages and the question to AI. Nothing new is read from the backend.

## Decisions
- D1 — One file per kind of thing: `main-page.tsx` puts the sections in order, `main-sections.tsx` holds those that only show, `main-tries.tsx` holds those the visitor can try. Reason: each stays short.
- D2 — The pictures of the reading place and of the parent's phone are the pictures of the design (`s-Home`, `s-PhoneMy`, `s-AppParent`), marked as an example.
- D3 — "Ба наздикӣ" is one small component, `Soon`. When a function is ready, its label is removed in one place.
- D4 — `/market` and `/clubs` are real addresses with the common state page of 015, so links to them will not change later.
- D5 — The questions are `<details>` of the browser: they open without scripts.
- D6 — The books of the example are shown only by the web part; the backend never returns them. Reason: nobody can take them for books of the site.
- D7 — The branch starts from `work/2026-12-31-016-new-stack`. No new package and no new ADR.

## Contracts
- Addresses: `/market`, `/clubs` (open to everyone, only the message for now).
- `GET /api/main-page` also says `empty: boolean`, true while no book is published.

## Files
- Create: `src/ui/main-sections.tsx`, `src/ui/main-tries.tsx`, `src/ui/main-sections.module.css`, `src/ui/soon.tsx`, `src/ui/soon-page.tsx`, `src/ui/sample-book.tsx`, `src/ui/grade-samples.ts`, `src/app/market/page.tsx`, `src/app/clubs/page.tsx`, pictures in `public/covers` and `public/main`, `e2e/017-main.spec.ts`.
- Modify: `src/ui/main-page.tsx`, `src/ui/main-page.module.css`, `src/ui/main-header.tsx`, `src/ui/grade-picker.tsx`, `src/ui/icon.tsx`, `src/app/page.tsx`, `src/i18n/messages/*/main.json`, `api/catalog/catalogue.service.ts`, `api/catalog/catalogue.controller.ts`, `e2e/014-main.spec.ts` (the tests of what this change replaces).

## Tasks
- [x] T1 — The shelf with the readers of the example, the five sample books of class 1, the links and pages of the market and the clubs · AC: 017-AC2, 017-AC3, 017-AC8 · files: src/ui/main-page.tsx, src/ui/grade-picker.tsx, src/ui/main-header.tsx, src/app/market, src/app/clubs, api/catalog
- [x] T2 — The sections that only show: the reading place, when a book is read, the club, the parents, the price, the questions · AC: 017-AC1, 017-AC7, 017-AC9 · files: src/ui/main-sections.tsx, src/ui/soon.tsx, public/main, src/i18n/messages
- [x] T3 — The sections to try: the test squares, the ages, the question to AI · AC: 017-AC4, 017-AC5, 017-AC6 · files: src/ui/main-tries.tsx, src/i18n/messages
- [x] T4 — Compared with the design side by side on a computer and a phone, three languages, 360 px, all suites · AC: 017-AC1, 017-AC10 · files: src/ui, e2e/017-main.spec.ts, e2e/014-main.spec.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 017-AC1 | T2, T4 | e2e `[017-AC1] shows every section of the design in its order`; pictures beside the design |
| 017-AC2 | T1 | e2e `[017-AC2] names readers only under sample covers and says it is an example` |
| 017-AC3 | T1 | e2e `[017-AC3] shows five sample books of class 1 while the site has no books` |
| 017-AC4 | T3 | e2e `[017-AC4] counts the answers of a test` |
| 017-AC5 | T3 | e2e `[017-AC5] locks the books above the chosen age` |
| 017-AC6 | T3 | e2e `[017-AC6] keeps the question and says that AI opens soon` |
| 017-AC7 | T2 | e2e `[017-AC7] opens and closes an answer without scripts` |
| 017-AC8 | T1 | e2e `[017-AC8] says that the market and the clubs open soon` |
| 017-AC9 | T2 | e2e `[017-AC9] marks every section whose function does not work yet` |
| 017-AC10 | T4 | e2e `[017-AC10] speaks three languages and has no sideways scroll` |

## Risks
- The page becomes long and heavy. Pictures below the first screen load only when they come near.
- Three tests of 014 meet what this change replaces: one says that the names and sections are absent, one expects the words of an empty class for class 1, one finds only a single «Сабти ном». The owner has replaced that decision; the tests are changed and the change is named in the report.

## Log
- 2026-12-31 — created.
