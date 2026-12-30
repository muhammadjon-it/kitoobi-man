---
status: approved
change: "012"
spec: changes/012-reading-habit/spec.md
created: 2026-12-30
---

# 012 — Plan

## Approach
This part adds no new counting: the tree, the streak and the year are read from the reading days, pages and completions that already exist. Dates are handled by small pure functions with a table of examples from the spec. Pictures for sharing are drawn on the server in two sizes with the fonts of the site. Reminders are chosen by one job every five minutes.

## Decisions
- D1 — The state of the tree is a function `treeState(lastReadingDay, registeredDay, today)`; nothing is stored. Reason: a stopped worker cannot leave a wrong tree. Example from the spec: read on Monday, yellow on Friday.
- D2 — The timer runs in the browser and saves `{ day, minutes, left }` on the server at pause; the day in it makes it end at midnight. Reason: AC2 on two devices.
- D3 — A reminder is one row per person and Dushanbe day with a unique key. Reason: never more than one a day (AC34), also when the job runs twice. The number of reminders since the last reading day gives AC35.
- D4 — Sharing pictures are PNG 1080×1350 and 1080×1920 drawn with `@napi-rs/canvas`; sharing uses the phone's own share window with a file, otherwise a download.
- D5 — A quote keeps its text, author, title and page as they were. Reason: it stays readable after the book closes (AC16).
- D6 — Pages of a year come from `pages_read` (003), one row per person, book, page and year.
- D7 — Past years are frozen in a row on 1 January by a job; if the row is missing, the year is counted on the fly.

## Contracts
- Tables: `timers` (user_id, day, minutes, seconds_left, state), `quotes` (user_id, book_id, version_id, page, text, title, author), `reminder_settings` (time default 19:00, every_day, off), `reminders_sent` (user_id, day unique), `year_results` (user_id, year, data).
- Routes: `GET, PUT /api/me/timer`, `GET, POST /api/quotes`, `DELETE /api/quotes/[id]`, `GET /api/quotes/[id]/picture?size=post|story`, `GET /api/me/tree`, `GET /api/me/stats`, `GET, PUT /api/me/reminders`, `GET /api/me/year/[year]`, `GET /api/me/year/[year]/picture`.
- Notification kinds: `reading_reminder`, `year_ready`. When reminders are off, neither the bell nor the phone gets them.
- Jobs: `reminders.send` every 5 minutes, `year.ready` on 20 December 10:00, `year.freeze` on 1 January, Dushanbe time.

## Files
- Create: `src/db/schema/habit.ts`, `src/server/habit/`, `src/server/quotes/`, `src/server/pictures/`, `src/app/notes/`, `src/app/tree/`, `src/app/year/`.
- Modify: `src/ui/reader/reader.tsx`, `src/ui/reader/selection-menu.tsx`, `src/app/profile/page.tsx`.

## Tasks
- [ ] T1 — Add the reading timer · AC: 012-AC1, 012-AC2, 012-AC3, 012-AC4, 012-AC5 · files: src/db/schema/habit.ts, src/server/habit/timer.ts, src/app/api/me/timer/route.ts, src/ui/reader/timer.tsx, src/ui/reader/timer.test.ts, e2e/012-timer.spec.ts
- [ ] T2 — Add the notebook of quotes · AC: 012-AC10, 012-AC11, 012-AC12, 012-AC13, 012-AC16, 012-AC17, 012-AC18, 012-AC19 · files: src/server/quotes/quotes.ts, src/app/api/quotes/route.ts, src/ui/reader/selection-menu.tsx, src/app/notes/page.tsx, src/server/quotes/quotes.test.ts, e2e/012-quotes.spec.ts
- [ ] T3 — Draw and share pictures of quotes · AC: 012-AC14, 012-AC15 · files: src/server/pictures/draw.ts, src/server/pictures/quote-picture.ts, src/app/api/quotes/[id]/picture/route.ts, src/ui/share-picture.tsx, src/server/pictures/quote-picture.test.ts, e2e/012-quotes.spec.ts
- [ ] T4 — Write the date rules of the tree and the streak · AC: 012-AC21, 012-AC22, 012-AC25 · files: src/server/habit/tree-state.ts, src/server/habit/tree-state.test.ts
- [ ] T5 — Build the tree and the numbers in the profile · AC: 012-AC20, 012-AC23, 012-AC24 · files: src/server/habit/tree.ts, src/app/api/me/tree/route.ts, src/app/tree/page.tsx, src/ui/tree.tsx, src/app/profile/page.tsx, src/server/habit/tree.test.ts, e2e/012-tree.spec.ts
- [ ] T6 — Add reminders and their settings · AC: 012-AC30, 012-AC31, 012-AC32, 012-AC33, 012-AC34, 012-AC35 · files: src/server/habit/reminders.ts, src/worker/jobs/reminders.ts, src/app/api/me/reminders/route.ts, src/ui/reminder-settings.tsx, src/server/habit/reminders.test.ts
- [ ] T7 — Add the results of the year · AC: 012-AC40, 012-AC41, 012-AC42, 012-AC44, 012-AC45 · files: src/server/habit/year.ts, src/worker/jobs/year.ts, src/app/api/me/year/[year]/route.ts, src/app/year/[year]/page.tsx, src/server/habit/year.test.ts, e2e/012-year.spec.ts
- [ ] T8 — Share the results of the year · AC: 012-AC43 · files: src/server/pictures/year-picture.ts, src/app/api/me/year/[year]/picture/route.ts, src/server/pictures/year-picture.test.ts
- [ ] T9 — Walk every screen, language and failure of this part; direct requests · AC: 012-AC90, 012-AC91, 012-AC92, 012-AC93 · files: e2e/012-walk.spec.ts, src/server/habit/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 012-AC1 | T1 | unit test `[012-AC1] counts down the chosen minutes during reading`; e2e test `[012-AC1] counts down the chosen minutes during reading` |
| 012-AC2 | T1 | integration test `[012-AC2] pauses outside a book and goes on in any book on the same day`; e2e test `[012-AC2] pauses outside a book and goes on in any book on the same day` |
| 012-AC3 | T1 | e2e test `[012-AC3] says that time is up without closing the page and offers a test, more time or the end` |
| 012-AC4 | T1 | e2e test `[012-AC4] says when the test returns if none are left today` |
| 012-AC5 | T1 | unit test `[012-AC5] refuses less than 5 and more than 120 minutes` |
| 012-AC10 | T2 | integration test `[012-AC10] saves a selected phrase with the book and page`; e2e test `[012-AC10] saves a selected phrase with the book and page` |
| 012-AC11 | T2 | integration test `[012-AC11] refuses more than 300 characters` |
| 012-AC12 | T2 | e2e test `[012-AC12] lists quotes, new first, and opens the page of the book` |
| 012-AC13 | T2 | integration test `[012-AC13] deletes a quote` |
| 012-AC14 | T3 | integration test `[012-AC14] shows a picture with phrase, author, book and site in two sizes`; e2e test `[012-AC14] shows a picture with phrase, author, book and site in two sizes` |
| 012-AC15 | T3 | e2e test `[012-AC15] opens the phone's share window or offers a download`; browser walk: opens the phone's share window or offers a download |
| 012-AC16 | T2 | integration test `[012-AC16] keeps quotes of a closed book` |
| 012-AC17 | T2 | e2e test `[012-AC17] explains why a phrase cannot be selected on a page without text` |
| 012-AC18 | T2 | e2e test `[012-AC18] shows how to save the first quote` |
| 012-AC19 | T2 | integration test `[012-AC19] does not open the page of a closed or hidden book and says why` |
| 012-AC20 | T5 | integration test `[012-AC20] grows a branch with every read book`; e2e test `[012-AC20] grows a branch with every read book` |
| 012-AC21 | T4 | unit test `[012-AC21] turns leaves yellow after three days without reading, Monday to Friday` |
| 012-AC22 | T4 | unit test `[012-AC22] turns them green after a new reading day` |
| 012-AC23 | T5 | e2e test `[012-AC23] shows a sprout and explains the first branch` |
| 012-AC24 | T5 | integration test `[012-AC24] shows read books, points of the week and the days in a row`; e2e test `[012-AC24] shows read books, points of the week and the days in a row` |
| 012-AC25 | T4 | unit test `[012-AC25] counts three days from registration for a person who never read` |
| 012-AC30 | T6 | integration test `[012-AC30] reminds every day at the chosen time from the day the leaves turn yellow` |
| 012-AC31 | T6 | integration test `[012-AC31] uses 19:00 until a time is chosen` |
| 012-AC32 | T6 | integration test `[012-AC32] reminds every day only when the person has not read by that time` |
| 012-AC33 | T6 | integration test `[012-AC33] sends nothing to the phone or the bell when switched off` |
| 012-AC34 | T6 | integration test `[012-AC34] never sends more than one a day` |
| 012-AC35 | T6 | integration test `[012-AC35] stops after 7 in a row until the next reading day` |
| 012-AC40 | T7 | integration test `[012-AC40] shows books, pages, days, months and the book with the best exam`; e2e test `[012-AC40] shows books, pages, days, months and the book with the best exam` |
| 012-AC41 | T7 | integration test `[012-AC41] counts a page once a year` |
| 012-AC42 | T7 | integration test `[012-AC42] tells readers of this year on 20 December at 10:00` |
| 012-AC43 | T8 | integration test `[012-AC43] draws the results with the first name only` |
| 012-AC44 | T7 | integration test `[012-AC44] keeps past years and opens them` |
| 012-AC45 | T7 | e2e test `[012-AC45] offers a book when nothing was read this year` |
| 012-AC90 | T9 | e2e test `[012-AC90] shows failure with retry` |
| 012-AC91 | T9 | e2e test `[012-AC91] shows screens, pictures and notifications in three languages and leaves the quote as it is` |
| 012-AC92 | T9 | e2e test `[012-AC92] has no sideways scroll at 360 px and on a computer` |
| 012-AC93 | T9 | integration test `[012-AC93] refuses another person's quotes, tree and year and asks a guest to sign in` |

## Risks
- Instagram may accept a picture only through the phone's share window; on a computer the reader downloads it.
- Reminders reach the phone only if the person allowed notifications.
- Quotes copy short pieces of books; 300 characters and the source under each keep it modest.

## Log
- 2026-12-30 — created.
