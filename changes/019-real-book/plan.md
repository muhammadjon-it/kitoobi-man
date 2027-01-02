---
status: approved
change: "019"
spec: changes/019-real-book/spec.md
created: 2027-01-02
---

# 019 — Plan

## Approach
The pages stay pictures; only the way they lie on the screen changes. A book is two fixed sides and one leaf made of eight nested strips, so the paper bends. The leaf follows a number from 0 to 1, moved by a hand or by time. Points are rows "person, book, page", written by the server after its own check of time; the rating is a sum over these rows. A cover set by the owner is one more file key on the book.

## Decisions
- D1 — The turn is our own CSS 3D and about 150 lines, no package. Reason: the known page-flip packages are not kept up and take the pages as static children, while ours load on demand and may fail or wait.
- D2 — The width of a page is the larger of "fits whole" and 620 px, never more than its half of the stage. Zoom multiplies it, as before. Reason: at 620 px the letters of a school book are about 14 px high.
- D3 — The leaf is drawn only while it turns; at rest there are two ordinary pictures. So a screen reader, zoom and the tests of 003 see the same pages as before. The place is saved only after the turn is finished.
- D4 — `read_pages (user_id, book_id, page, read_at)` with the key of the first three: a repeated request changes nothing (ADR-0011). The server gives points for at most two neighbouring pages and only if the person's last row is at least 9 seconds old.
- D5 — The rating is one SQL query with `rank()`. A read book is counted at the row with which nine tenths of its pages were reached. The week starts on Monday 00:00 in Dushanbe (`src/shared/clock.ts`).
- D6 — `books.cover_key` is empty or the owner's picture; every place asks `/api/books/:id/cover`, which takes it first. The picture is made again with `sharp` (WebP, at most 900 px wide), so nothing but pixels of the sent file is kept.
- D7 — Real covers come from the ministry's library marifat.tj, where the files of the books came from; 39 more are drawn by us. They are loaded through the owner's own route and are not kept in git.
- D8 — No new package. One migration.

## Contracts
- `POST /api/books/:id/read-pages { version, page, through }` → `{ points, week }`; 401, 403 as for reading, 429 `too_fast`.
- `GET /api/rating?period=week|last|all` → `{ rows: [{ place, name, books, points, me }], mine: { place, points, books, toNext } | null, week, total }`.
- `PUT /api/owner/books/:id/cover` — the body is the picture; `DELETE` returns to the first page of the PDF.

## Files
- Create: `prisma/migrations/20270102000000_rating`, `api/reading/points.service.ts`, `api/rating/`, `api/catalog/cover.service.ts`, `src/ui/reader/leaf.tsx`, `src/ui/reader/use-leaf.ts`, `src/ui/reader/use-points.ts`, `src/app/rating/`, `src/ui/cover-upload.tsx`, tests beside them, `e2e/019-real-book.spec.ts`.
- Modify: `prisma/schema.prisma`, `api/catalog/*`, `api/reading/*`, `src/ui/reader/*`, `src/ui/shell.tsx`, `src/ui/tab-bar.tsx`, `src/ui/book-card.tsx`, `src/app/books/[id]/book.tsx`, `src/app/profile/profile.tsx`, `src/app/owner/books/[id]/owner-book.tsx`, `src/i18n/messages/*`.

## Tasks
- [ ] T1 — The server keeps read pages, refuses too many of them and counts the rating · AC: 019-AC30, 019-AC31, 019-AC32, 019-AC36 · files: prisma, api/reading, api/rating
- [ ] T2 — The owner sets a cover and takes it back · AC: 019-AC10, 019-AC11, 019-AC12 · files: api/catalog, src/ui/cover-upload.tsx
- [ ] T3 — Large pages, the body of the book, the closed book and the lower bar · AC: 019-AC1, 019-AC4, 019-AC5, 019-AC6 · files: src/ui/reader
- [ ] T4 — The leaf that bends, follows the hand and waits for its picture · AC: 019-AC2, 019-AC3, 019-AC7, 019-AC8 · files: src/ui/reader
- [ ] T5 — Points while reading, the rating page, its place in the menus and the profile · AC: 019-AC33, 019-AC34, 019-AC35, 019-AC37, 019-AC38 · files: src/app/rating, src/ui/reader, src/ui/shell.tsx
- [ ] T6 — The language in the profile, tidy cards and book page · AC: 019-AC20, 019-AC21 · files: src/app/profile, src/ui/shell.tsx, src/ui/book-card.tsx, src/app/books
- [ ] T7 — Load the covers of 125 books; three languages, 360 px, pictures beside the design, all suites in three browsers · AC: 019-AC40 · files: src/i18n/messages, e2e

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 019-AC1 | T3 | e2e `[019-AC1] opens a page large enough to read`; screenshot |
| 019-AC2 | T4 | e2e `[019-AC2] bends the leaf and lays it on the other side`; screenshot |
| 019-AC3 | T4 | e2e `[019-AC3] leads the leaf by the hand and lets it fall back` |
| 019-AC4 | T3 | e2e `[019-AC4] shows a new book closed and a begun one open`; screenshot |
| 019-AC5 | T3 | e2e `[019-AC5] grows the left pile of pages`; screenshot |
| 019-AC6 | T3 | e2e `[019-AC6] goes to a page by the slider` |
| 019-AC7 | T4 | e2e `[019-AC7] changes pages at once when less motion is asked` |
| 019-AC8 | T4 | e2e `[019-AC8] turns to a page that is still loading` |
| 019-AC10 | T2 | test and e2e `[019-AC10] shows the owner's cover everywhere and keeps it in a new version` |
| 019-AC11 | T2 | test `[019-AC11] refuses a wrong cover and keeps the old one` |
| 019-AC12 | T2 | test `[019-AC12] returns to the first page of the file` |
| 019-AC20 | T6 | e2e `[019-AC20] changes the language in the profile`; screenshot |
| 019-AC21 | T6 | e2e `[019-AC21] keeps cards and the book page tidy`; screenshot |
| 019-AC30 | T1, T5 | test and e2e `[019-AC30] gives a point for each page read for 10 seconds` |
| 019-AC31 | T1 | test `[019-AC31] gives no second point for a page` |
| 019-AC32 | T1 | test `[019-AC32] refuses points that come too fast or for a closed book` |
| 019-AC33 | T5 | e2e `[019-AC33] counts the points while reading`; screenshot |
| 019-AC34 | T5 | test and e2e `[019-AC34] orders the three lists`; screenshot |
| 019-AC35 | T5 | test `[019-AC35] shows a hundred people and the own place` |
| 019-AC36 | T1 | test `[019-AC36] starts a new week on Monday in Dushanbe` |
| 019-AC37 | T5 | e2e `[019-AC37] explains an empty rating` |
| 019-AC38 | T5 | test and e2e `[019-AC38] shows the rating in the menus and never to a guest` |
| 019-AC40 | T7 | e2e `[019-AC40] speaks three languages and stays inside the screen` |

## Risks
- A weak phone may turn the leaf unevenly: only one leaf exists at a time, and "less motion" switches it off.
- Small covers of the ministry (217 px wide) look soft on the closed book; the owner can set a better picture.
- Older tests that read the exact width of a page or the language menu change; each is named in the report.

## Log
- 2027-01-02 — created.
- 2027-01-02 — approved by the owner («Утверждаю»).
