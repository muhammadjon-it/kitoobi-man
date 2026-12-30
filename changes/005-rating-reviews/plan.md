---
status: approved
change: "005"
spec: changes/005-rating-reviews/spec.md
created: 2026-12-30
---

# 005 — Plan

## Approach
A book becomes "read" on the server when three facts meet: read to the end (003), all available chapter tests passed and the exam passed (004). At that moment one row with the date and the score is written; the rating is a query over these rows. Reviews are a small separate area that reuses complaints and notifications of 002.

## Decisions
- D1 — `book_completions` keeps person, book, date and score; a better result updates the score and never the date. Reason: AC4 and AC14 follow, the improved score lands in the week of completion.
- D2 — The check "is the book read" runs after every finished test and after the last page, from one function. Reason: the order of reading and tests is free.
- D3 — Places use the database function `RANK()` over points and number of books, on request, without a cache. Reason: 1, 1, 3 is exactly `RANK()`, and a thousand readers is small. The week starts on Monday 00:00 Dushanbe time by the clock module.
- D4 — Names are shown only through `publicName(user, viewer, style)` with styles `full` and `short` («Мадина С.»). Reason: part 007 hides a child's name in one place.
- D5 — A review has status `shown`, `hidden`, `waiting`; editing a hidden one or deleting it and writing anew gives `waiting`. The trace of a hidden review stays after deletion.
- D6 — The average is counted from shown reviews by a query, not stored.

## Contracts
- Tables: `book_completions` (user_id, book_id unique together, completed_at, score), `reviews` (user_id, book_id, stars, text, status, hidden_reason, deleted_at).
- Routes: `GET /api/rating?period=week|last|all`, `GET /api/books/[id]/progress`, `GET, PUT, DELETE /api/books/[id]/review`, `GET /api/books/[id]/reviews`, `POST /api/admin/reviews/[id]/decision`.
- `score = sum(best chapter percents) + 2 * best exam percent`.
- `onBookCompleted(userId, bookId)` event; used by 006, 007 and 012.
- Notification kinds: `review_hidden`, `review_returned`. Complaint target `review`.

## Files
- Create: `src/db/schema/rating.ts`, `src/db/schema/reviews.ts`, `src/server/rating/`, `src/server/reviews/`, `src/server/accounts/public-name.ts`, `src/app/rating/page.tsx`.
- Modify: `src/server/tests/attempts.ts`, `src/server/reading/position.ts`, `src/app/books/[id]/page.tsx`, `src/app/admin/complaints/page.tsx`.

## Tasks
- [ ] T1 — Add completions, the score and the single check after tests and reading · AC: 005-AC1, 005-AC2, 005-AC4, 005-AC5, 005-AC6 · files: src/db/schema/rating.ts, src/server/rating/complete-book.ts, src/server/tests/attempts.ts, src/server/reading/position.ts, src/server/rating/complete-book.test.ts
- [ ] T2 — Show what is left to read a book, and the book without text · AC: 005-AC3, 005-AC7 · files: src/app/api/books/[id]/progress/route.ts, src/server/rating/progress.ts, src/ui/book-progress.tsx, src/server/rating/progress.test.ts
- [ ] T3 — Add the ranking query and public names · AC: 005-AC11, 005-AC12, 005-AC14, 005-AC18, 005-AC19 · files: src/server/rating/ranking.ts, src/server/accounts/public-name.ts, src/server/rating/ranking.test.ts
- [ ] T4 — Build the rating screen · AC: 005-AC10, 005-AC13, 005-AC15, 005-AC16, 005-AC17 · files: src/app/api/rating/route.ts, src/app/rating/page.tsx, src/ui/rating-list.tsx, e2e/005-rating.spec.ts
- [ ] T5 — Add reviews with stars on the book page · AC: 005-AC30, 005-AC31, 005-AC32, 005-AC33, 005-AC34, 005-AC35, 005-AC36, 005-AC37 · files: src/db/schema/reviews.ts, src/server/reviews/reviews.ts, src/app/api/books/[id]/review/route.ts, src/app/api/books/[id]/reviews/route.ts, src/ui/reviews.tsx, src/server/reviews/reviews.test.ts, e2e/005-reviews.spec.ts
- [ ] T6 — Add complaints about reviews and decisions · AC: 005-AC40, 005-AC41, 005-AC42, 005-AC43, 005-AC44, 005-AC45, 005-AC46 · files: src/server/reviews/moderation.ts, src/app/api/admin/reviews/[id]/decision/route.ts, src/app/admin/complaints/page.tsx, src/server/reviews/moderation.test.ts
- [ ] T7 — Walk every screen, language and failure of this part; direct requests · AC: 005-AC90, 005-AC91, 005-AC92, 005-AC93 · files: e2e/005-walk.spec.ts, src/server/rating/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 005-AC1 | T1 | integration test `[005-AC1] counts a book as read after the last page, all available tests and the exam` |
| 005-AC2 | T1 | unit test `[005-AC2] adds the best chapter percents and the doubled exam percent` |
| 005-AC3 | T2 | integration test `[005-AC3] shows what is left: reading, tests or the exam`; e2e test `[005-AC3] shows what is left: reading, tests or the exam` |
| 005-AC4 | T1 | integration test `[005-AC4] replaces the score by a better one in the total and in the week of completion` |
| 005-AC5 | T1 | integration test `[005-AC5] changes no points after training or a quiz` |
| 005-AC6 | T1 | integration test `[005-AC6] keeps a read book and its points after a new version` |
| 005-AC7 | T2 | integration test `[005-AC7] explains a book without an exam and asks the owner for a better file`; e2e test `[005-AC7] explains a book without an exam and asks the owner for a better file` |
| 005-AC10 | T4 | e2e test `[005-AC10] shows the week and the total with place and full name` |
| 005-AC11 | T3 | integration test `[005-AC11] puts more points first and then more books` |
| 005-AC12 | T3 | integration test `[005-AC12] gives equal readers one place and the next the third` |
| 005-AC13 | T4 | integration test `[005-AC13] shows the first 100 and the reader's own place below`; e2e test `[005-AC13] shows the first 100 and the reader's own place below` |
| 005-AC14 | T3 | integration test `[005-AC14] starts a new week on Monday 00:00 Dushanbe time` |
| 005-AC19 | T3 | integration test `[005-AC19] shows last week with improved results` |
| 005-AC15 | T4 | e2e test `[005-AC15] explains an empty week and how to get points` |
| 005-AC16 | T4 | e2e test `[005-AC16] explains the reader's row without points` |
| 005-AC17 | T4 | integration test `[005-AC17] asks a guest to sign in and gives no names`; e2e test `[005-AC17] asks a guest to sign in and gives no names` |
| 005-AC18 | T3 | integration test `[005-AC18] hides a blocked reader and keeps the reviews` |
| 005-AC30 | T5 | integration test `[005-AC30] shows a review with name, first letter of the surname and date`; e2e test `[005-AC30] shows a review with name, first letter of the surname and date` |
| 005-AC31 | T5 | integration test `[005-AC31] refuses a review of a book that was never opened` |
| 005-AC32 | T5 | integration test `[005-AC32] refuses no stars, empty or over 1000 characters and keeps the text`; e2e test `[005-AC32] refuses no stars, empty or over 1000 characters and keeps the text` |
| 005-AC33 | T5 | integration test `[005-AC33] opens the existing review instead of a second one` |
| 005-AC34 | T5 | integration test `[005-AC34] removes a deleted review from the page and the average` |
| 005-AC35 | T5 | integration test `[005-AC35] shows the average, the number and the newest reviews first, also to a guest`; e2e test `[005-AC35] shows the average, the number and the newest reviews first, also to a guest` |
| 005-AC36 | T5 | e2e test `[005-AC36] invites those who started the book to write the first review` |
| 005-AC37 | T5 | e2e test `[005-AC37] returns a guest to the book after sign-in` |
| 005-AC40 | T6 | integration test `[005-AC40] passes a complaint with the review to admins and the owner`; e2e test `[005-AC40] passes a complaint with the review to admins and the owner` |
| 005-AC41 | T6 | integration test `[005-AC41] hides the review, lowers the average and tells the author why` |
| 005-AC42 | T6 | integration test `[005-AC42] returns the review and its stars` |
| 005-AC43 | T6 | integration test `[005-AC43] keeps a corrected or rewritten review away until a decision` |
| 005-AC44 | T6 | integration test `[005-AC44] closes the complaint and keeps the review` |
| 005-AC45 | T6 | integration test `[005-AC45] refuses a second complaint while the first is open` |
| 005-AC46 | T6 | e2e test `[005-AC46] says that there are no complaints about reviews` |
| 005-AC90 | T7 | e2e test `[005-AC90] shows failure with retry and keeps the review text` |
| 005-AC91 | T7 | e2e test `[005-AC91] shows screens in three languages and leaves reviews as written` |
| 005-AC92 | T7 | e2e test `[005-AC92] has no sideways scroll at 360 px and on a computer` |
| 005-AC93 | T7 | integration test `[005-AC93] refuses changing another's review, hiding without rights and points sent by the browser` |

## Risks
- A long book gives more points than a short one because every chapter counts. This is the approved rule; the owner will see it in real numbers.
- A new version with new chapters does not lower or raise the points of a read book until the reader passes tests again; D1 keeps the better score only.

## Log
- 2026-12-30 — created.
