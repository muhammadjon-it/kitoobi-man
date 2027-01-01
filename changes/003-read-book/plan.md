---
status: approved
change: "003"
spec: changes/003-read-book/spec.md
created: 2026-12-30
---

# 003 — Plan

## Approach
The worker prepares every version of a book: one picture per page and the page's text in blocks. The reader shows pictures and turns them simply; with a larger font it shows the text blocks with the drawings, formulas and tables cut from the picture. A place is saved with the time of reading, so the later device wins. Reading time is counted on the server from short reports of the browser and can never grow faster than the clock.

## Decisions
- D1 — Pages are WebP pictures 1400 px wide, made ahead by a job (ADR-0005). Reason: turning is instant and the PDF stays on the server. Measured here: under a second and about 100 KB per page on the grade 1 books.
- D2 — Text blocks are `heading`, `paragraph` and `picture` with a place on the page. Drawings come from the PDF; a page with tables, formulas or columns, or without usable text, is read by AI vision, which returns the same blocks. Reason: AC31 asks to keep formulas and tables as pictures in their places, and simple rules do not see them reliably.
- D3 — Before AI reads all pages of the first real book, T3 runs it on 10 pages and shows the owner the price per page. Reason: this is the only step of the part that costs money.
- D4 — Place in the book: `{ page, readAt }`; the server keeps the newest `readAt` and never accepts one from the future. Reason: AC21 and AC41 are the same rule.
- D5 — Reading reports come every 30 seconds with seconds of activity and opened pages; the server credits at most the time since the last credit of this person. Reason: two open tabs, and later sound with an open page (009), count once. The answer also says whether the book is still open to the reader; part 007 needs it.
- D6 — Five neighbour pages are loaded ahead in memory only; places and reports wait in browser storage while there is no connection. Reason: AC42 without giving away the book for offline reading.
- D7 — Auto-scroll is one long strip of page pictures moved by the browser's frame clock. Reason: works for pages without text (AC10).
- D8 — "Read to the end" is a row with the date for person and book, set when the last page is reported.

## Contracts
- Tables: `book_pages` (version_id, n, image_key, width, height, text, blocks, text_status `ready`, `failed`, text_hash), `reading_positions` (user_id, book_id, version_id, page, read_at), `reading_days` (user_id, day, seconds), `reading_time` (user_id, book_id, day, seconds), `pages_read` (user_id, book_id, page, year, first_at), `book_finished` (user_id, book_id, finished_at), `reader_settings` (night, font_size, scroll_speed), `books.hidden_at`.
- Routes: `GET /api/books/[id]/read` (chapters, pages, place, settings), `GET /api/books/[id]/pages/[n]` (picture), `GET /api/books/[id]/pages/[n]/text` (blocks), `GET /api/books/[id]/pages/[n]/pictures/[k]`, `PUT /api/books/[id]/position`, `POST /api/reading/report`, `PATCH /api/me/reader`, `GET /api/me/books`, `POST /api/owner/books/[id]/pages/retry`.
- `POST /api/reading/report { bookId, seconds, pages[] }` answers `{ access }`.
- Access reason added: `hidden_started` for a reader who already began the book.
- Jobs: `book.preparePages { versionId }`, `book.readPage { versionId, n }`; port `Ai.readPage(image)`.

## Files
- Create: `src/db/schema/reading.ts`, `src/server/reading/`, `src/server/pdf/render.ts`, `src/server/pdf/blocks.ts`, `src/worker/jobs/prepare-pages.ts`, `src/app/books/[id]/read/`, `src/ui/reader/`, `src/app/my-books/page.tsx`.
- Modify: `src/server/access/book-access.ts`, `src/app/books/[id]/page.tsx` (button Read), `src/app/owner/books/[id]/page.tsx` (pages without text).

## Tasks
- [x] T1 — Render page pictures in a job after each upload and once for books uploaded earlier · AC: 003-AC33 · files: src/db/schema/reading.ts, src/server/pdf/render.ts, src/worker/jobs/prepare-pages.ts, src/server/pdf/render.test.ts
- [ ] T2 — Split page text into blocks and cut drawings out of the picture · AC: 003-AC31 · files: src/server/pdf/blocks.ts, src/server/pdf/blocks.test.ts
- [ ] T3 — Read scans and pages with tables, formulas or columns by AI vision; first a priced trial on 10 pages · AC: 003-AC33, 003-AC34 · files: src/server/ai/read-page.ts, src/server/ports/ai.ts, src/worker/jobs/read-page.ts, src/server/ai/read-page.test.ts, scripts/try-read-pages.ts
- [x] T4 — Extend the access decision and serve pages, blocks and pictures only through it · AC: 003-AC50, 003-AC51, 003-AC53 · files: src/server/access/book-access.ts, src/app/api/books/[id]/pages/[n]/route.ts, src/app/api/books/[id]/pages/[n]/text/route.ts, src/app/api/books/[id]/pages/[n]/pictures/[k]/route.ts, src/server/reading/pages.test.ts
- [x] T5 — Build the reader: two pages or one, turning by finger, edge and arrow key, header with chapter and page · AC: 003-AC1, 003-AC2, 003-AC3, 003-AC4, 003-AC5, 003-AC6 · files: src/app/books/[id]/read/page.tsx, src/ui/reader/reader.tsx, src/ui/reader/pager.ts, src/ui/reader/pager.test.ts, e2e/003-reader.spec.ts
- [x] T6 — Save the place across devices and handle new versions · AC: 003-AC20, 003-AC21, 003-AC24, 003-AC7 · files: src/server/reading/position.ts, src/app/api/books/[id]/position/route.ts, src/server/reading/position.test.ts
- [x] T7 — Add My books with Continue and the hidden book · AC: 003-AC22, 003-AC23, 003-AC52 · files: src/app/my-books/page.tsx, src/app/api/me/books/route.ts, src/server/reading/my-books.ts, src/server/reading/my-books.test.ts
- [ ] T8 — Add night mode, font size and flowing text · AC: 003-AC30, 003-AC31, 003-AC32 · files: src/ui/reader/text-view.tsx, src/ui/reader/settings.tsx, src/app/api/me/reader/route.ts, src/server/reading/settings.ts, e2e/003-reader.spec.ts
- [ ] T9 — Add auto-scroll with speed, pause and stop at the end · AC: 003-AC10, 003-AC11, 003-AC12, 003-AC13 · files: src/ui/reader/auto-scroll.ts, src/ui/reader/auto-scroll.test.ts, e2e/003-reader.spec.ts
- [ ] T10 — Count reading time, pages and reading days on the server · AC: 003-AC60, 003-AC61, 003-AC62 · files: src/server/reading/report.ts, src/app/api/reading/report/route.ts, src/ui/reader/activity.ts, src/ui/reader/activity.test.ts, src/server/reading/report.test.ts
- [ ] T11 — Handle a lost connection in the reader · AC: 003-AC40, 003-AC41, 003-AC42 · files: src/ui/reader/offline.ts, src/ui/reader/offline.test.ts, e2e/003-offline.spec.ts
- [x] T12 — Walk every screen, language and failure of this part; no download, no buttons of later parts · AC: 003-AC90, 003-AC91, 003-AC92 · files: e2e/003-walk.spec.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 003-AC1 | T5 | e2e test `[003-AC1] shows two pages on a computer and one on a phone` |
| 003-AC2 | T5 | e2e test `[003-AC2] turns pages by swipe, edge and arrow keys` |
| 003-AC3 | T5 | e2e test `[003-AC3] shows the chapter, the page number and the total` |
| 003-AC4 | T5 | e2e test `[003-AC4] opens a chosen chapter or page` |
| 003-AC5 | T5 | unit test `[003-AC5] stays in place for a missing page and says how many pages there are`; e2e test `[003-AC5] stays in place for a missing page and says how many pages there are` |
| 003-AC6 | T5 | e2e test `[003-AC6] enlarges a page and lets it be moved` |
| 003-AC7 | T6 | integration test `[003-AC7] marks the book as read to the end on its last page` |
| 003-AC10 | T9 | e2e test `[003-AC10] moves the pages at the chosen speed, also pages without text` |
| 003-AC11 | T9 | unit test `[003-AC11] changes the speed at once and remembers it`; e2e test `[003-AC11] changes the speed at once and remembers it` |
| 003-AC12 | T9 | e2e test `[003-AC12] stops by a touch or Pause and goes on from the same place` |
| 003-AC13 | T9 | unit test `[003-AC13] stops at the end of the book` |
| 003-AC20 | T6 | integration test `[003-AC20] opens the book on the last page on any device` |
| 003-AC21 | T6 | integration test `[003-AC21] keeps the place of the later reading` |
| 003-AC22 | T7 | integration test `[003-AC22] lists started books, the last one first, with cover, page and Continue`; e2e test `[003-AC22] lists started books, the last one first, with cover, page and Continue` |
| 003-AC23 | T7 | e2e test `[003-AC23] offers the catalogue when nothing was started` |
| 003-AC24 | T6 | integration test `[003-AC24] opens a new version on the same or the last page and says that the book was updated`; e2e test `[003-AC24] opens a new version on the same or the last page and says that the book was updated` |
| 003-AC30 | T8 | e2e test `[003-AC30] shows a dark page with light text and remembers it` |
| 003-AC31 | T2, T8 | e2e test `[003-AC31] flows the text at the chosen size with pictures in place and page numbers kept` |
| 003-AC32 | T8 | e2e test `[003-AC32] says that the font does not change on a page without text and keeps night and zoom` |
| 003-AC33 | T1, T3 | integration test `[003-AC33] gets text for text pages and scans of new and earlier books` |
| 003-AC34 | T3 | integration test `[003-AC34] lists unread pages to the owner, retries them and lets the book be published anyway`; e2e test `[003-AC34] lists unread pages to the owner, retries them and lets the book be published anyway` |
| 003-AC40 | T11 | e2e test `[003-AC40] keeps the page and shows that there is no connection` |
| 003-AC41 | T11 | integration test `[003-AC41] saves the offline place unless another device read later`; e2e test `[003-AC41] saves the offline place unless another device read later` |
| 003-AC42 | T11 | e2e test `[003-AC42] promises an unloaded page and opens it when the connection returns` |
| 003-AC50 | T4 | e2e test `[003-AC50] asks a guest to sign in and then opens the same book` |
| 003-AC51 | T4 | integration test `[003-AC51] refuses a book older than the reader and names the age and the opening day`; e2e test `[003-AC51] refuses a book older than the reader and names the age and the opening day` |
| 003-AC52 | T7 | integration test `[003-AC52] says that a hidden started book is unavailable, keeps the place, and answers others as not found` |
| 003-AC53 | T4 | integration test `[003-AC53] gives no page, text or picture of a closed book on a direct request` |
| 003-AC60 | T10 | integration test `[003-AC60] records time and opened pages and never more than the clock allows` |
| 003-AC61 | T10 | unit test `[003-AC61] stops counting after 5 minutes without action when auto-scroll is off` |
| 003-AC62 | T10 | integration test `[003-AC62] makes a day with 5 minutes of reading a reading day by Dushanbe time` |
| 003-AC90 | T12 | e2e test `[003-AC90] says that a book or page failed to load and retries` |
| 003-AC91 | T12 | e2e test `[003-AC91] shows all buttons in three languages and leaves the book text as it is` |
| 003-AC92 | T12 | e2e test `[003-AC92] has no sideways scroll at 360 px and on a computer` |

## Risks
- AI reading of pages costs money; the price per page is unknown until the trial of T3. Books with a clean text layer and simple pages do not need it.
- Rules for tables and formulas will miss some pages. The page picture always stays available, and the owner sees unread pages.
- Pictures take disk space: about 15–20 MB per 150-page book by the measured page sizes.
- Zoom and swipe on iPhone Safari differ from WebKit on Windows; they need one check on a real phone.

## Log
- 2026-12-30 — created.
