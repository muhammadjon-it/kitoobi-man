---
status: approved
change: "013"
spec: changes/013-community/spec.md
created: 2026-12-30
---

# 013 — Plan

## Approach
Four small areas share three things that already exist or are built once here: a set of the same questions for several people, a comment with a contact filter, and an invitation link. The duel and the common exam use the question bank of 004 but their own attempts, so they cannot touch the rating. A club is closed: every request checks membership.

## Decisions
- D1 — `shared_quizzes` holds the fixed list of questions for a duel or a common exam, and answers per person. Answers and right keys are given out only when the spec allows: both finished, or the month ended.
- D2 — Comments are one table with a place: a week of the book of the month or a club. The filter for phone numbers, e-mails and links is one function for both. Reason: one rule protects children everywhere.
- D3 — Invitation links are random tokens stored as a hash; the creator's own link of a club is made again when it is changed. A removed member is a row that blocks return.
- D4 — Weeks: `monthWeek(day)` gives 1–7, 8–14, 15–21, 22–end; club weeks start on Monday. Both are pure functions in the clock module.
- D5 — The place of the creator goes to the member with the earliest join date, in the same transaction as leaving.
- D6 — The number of a travelling book is 6 characters from an alphabet without look-alikes (no 0, O, 1, I). Reason: people write it by hand.
- D7 — Names use `publicName` of 005 and 007 with style `short`, in the result of a duel and for guests as each AC says; the full name of the club rating follows the general rating.
- D8 — An admin gets only the reported comment by its id; there is no admin route to a club's discussion.

## Contracts
- Tables: `duels` (book_id, author_id, friend_id, token_hash, quiz_id, status `invited`, `running`, `finished`, `failed`; invited_at, accepted_at, previous_id), `shared_quizzes`, `shared_answers`, `months` (year, month unique, book_id, version_id, week_chapters, quiz_id), `month_members`, `clubs` (name, book_id, owner_id, token_hash, closed_at), `club_members` (joined_at, left_at, removed_at), `club_plans` (club_id, book_id, monday, page_from, page_to), `comments` (place `month`, `club`; place_id, week, author_id, text, status, hidden_reason), `travel_books` (code, title, owner_id), `travel_stops` (user_id unique with book, city, day).
- Routes: `POST /api/duels`, `GET /api/duels`, `POST /api/duels/[token]/accept`, `POST /api/duels/[id]/answers`, `POST /api/duels/[id]/again`, `GET /api/duels/result/[token]`; `GET /api/month`, `POST /api/month/join`, `POST /api/month/exam`, `PUT /api/owner/month`; `POST /api/clubs`, `GET, PATCH /api/clubs/[id]`, `POST /api/clubs/join/[token]`, `members`, `plan`, `link`, `leave`, `rating`; `GET, POST /api/comments`, `DELETE /api/comments/[id]`, `POST /api/admin/comments/[id]/decision`; `POST /api/travel`, `GET /api/travel/[code]`, `POST /api/travel/[code]/stops`.
- Notification kinds: `duel_result`, `duel_again`, `month_week`, `club_week`, `comment_hidden`. Complaint target `comment`.
- Jobs: `duel.expire` hourly, `month.week` and `club.week` at 09:00, `month.close` on the first day at 00:05, Dushanbe time.

## Files
- Create: `src/db/schema/community.ts`, `src/server/duel/`, `src/server/month/`, `src/server/clubs/`, `src/server/comments/`, `src/server/travel/`, `src/app/duel/`, `src/app/month/`, `src/app/clubs/`, `src/app/travel/`.
- Modify: `src/server/clock.ts`, `src/app/admin/complaints/page.tsx`, `src/app/family/[childId]/page.tsx`, `src/app/family/link/page.tsx`, `src/server/access/book-endpoints.test.ts`.

## Tasks
- [ ] T1 — Add the shared quiz: the same questions, saved answers, hidden keys · AC: 013-AC6, 013-AC7, 013-AC14 · files: src/db/schema/community.ts, src/server/duel/shared-quiz.ts, src/server/duel/shared-quiz.test.ts
- [ ] T2 — Add the duel: link, consent, result, expiry, again · AC: 013-AC2, 013-AC4, 013-AC5, 013-AC8, 013-AC10, 013-AC11, 013-AC12, 013-AC15 · files: src/server/duel/duels.ts, src/app/api/duels/route.ts, src/app/api/duels/[token]/accept/route.ts, src/worker/jobs/expire-duels.ts, src/server/duel/duels.test.ts
- [ ] T3 — Build the duel screens and the shared result · AC: 013-AC1, 013-AC3, 013-AC9, 013-AC13 · files: src/app/duel/page.tsx, src/app/duel/[token]/page.tsx, src/app/duel/result/[token]/page.tsx, src/server/pictures/duel-picture.ts, e2e/013-duel.spec.ts
- [ ] T4 — Add comments with the contact filter · AC: 013-AC30, 013-AC31, 013-AC32, 013-AC35, 013-AC37 · files: src/server/comments/contact-filter.ts, src/server/comments/comments.ts, src/app/api/comments/route.ts, src/ui/comments.tsx, src/server/comments/contact-filter.test.ts, src/server/comments/comments.test.ts
- [ ] T5 — Add complaints about comments and decisions · AC: 013-AC33, 013-AC34, 013-AC36 · files: src/server/comments/moderation.ts, src/app/api/admin/comments/[id]/decision/route.ts, src/app/admin/complaints/page.tsx, src/server/comments/moderation.test.ts
- [ ] T6 — Add the book of the month: choice, weeks, members · AC: 013-AC20, 013-AC21, 013-AC22, 013-AC23, 013-AC26, 013-AC27, 013-AC28, 013-AC16, 013-AC17 · files: src/server/month/months.ts, src/server/clock.ts, src/app/api/month/route.ts, src/app/api/owner/month/route.ts, src/app/owner/month/page.tsx, src/app/month/page.tsx, src/worker/jobs/month.ts, src/server/month/months.test.ts, e2e/013-month.spec.ts
- [ ] T7 — Add the common exam and its results · AC: 013-AC24, 013-AC25, 013-AC29 · files: src/server/month/exam.ts, src/app/api/month/exam/route.ts, src/app/month/exam/page.tsx, src/server/month/exam.test.ts
- [ ] T8 — Add clubs: making, joining, members, creator's rights · AC: 013-AC40, 013-AC41, 013-AC45, 013-AC46, 013-AC47, 013-AC48, 013-AC53 · files: src/server/clubs/clubs.ts, src/app/api/clubs/route.ts, src/app/api/clubs/[id]/route.ts, src/app/api/clubs/join/[token]/route.ts, src/server/clubs/clubs.test.ts
- [ ] T9 — Add the club's plan, discussion, rating and screens · AC: 013-AC42, 013-AC43, 013-AC44, 013-AC49, 013-AC50, 013-AC51, 013-AC52, 013-AC54 · files: src/server/clubs/plan.ts, src/server/clubs/rating.ts, src/app/clubs/page.tsx, src/app/clubs/[id]/page.tsx, src/app/clubs/join/[token]/page.tsx, src/worker/jobs/club-weeks.ts, src/server/clubs/plan.test.ts, e2e/013-clubs.spec.ts
- [ ] T10 — Add the travelling book · AC: 013-AC60, 013-AC61, 013-AC62, 013-AC63, 013-AC64, 013-AC65 · files: src/server/travel/travel.ts, src/app/api/travel/route.ts, src/app/api/travel/[code]/route.ts, src/app/api/travel/[code]/stops/route.ts, src/app/travel/page.tsx, src/app/travel/[code]/page.tsx, src/server/travel/travel.test.ts, e2e/013-travel.spec.ts
- [ ] T11 — Walk every screen, language and failure of this part; direct requests · AC: 013-AC90, 013-AC91, 013-AC92, 013-AC93 · files: e2e/013-walk.spec.ts, src/server/clubs/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 013-AC1 | T3 | e2e test `[013-AC1] gives a link after choosing an open book` |
| 013-AC2 | T2 | integration test `[013-AC2] starts the duel of two and tells a third that the place is taken` |
| 013-AC3 | T3 | e2e test `[013-AC3] returns a guest to the duel after sign-in` |
| 013-AC4 | T2 | integration test `[013-AC4] does not start a duel with oneself` |
| 013-AC5 | T2 | integration test `[013-AC5] does not start when the book is closed to the friend and says why` |
| 013-AC6 | T1 | integration test `[013-AC6] gives both people the same 10 questions, each at any time` |
| 013-AC7 | T1 | integration test `[013-AC7] tells the first to finish to wait and shows no keys or score` |
| 013-AC8 | T2 | integration test `[013-AC8] shows both the score and tells them` |
| 013-AC9 | T3 | integration test `[013-AC9] shares a picture and a link with names without surnames and hides a hidden child`; e2e test `[013-AC9] shares a picture and a link with names without surnames and hides a hidden child` |
| 013-AC10 | T2 | integration test `[013-AC10] closes a duel after 7 days without consent or without answers` |
| 013-AC11 | T2 | integration test `[013-AC11] spends no limit and changes no points` |
| 013-AC12 | T2 | integration test `[013-AC12] invites the same friend with other questions after consent` |
| 013-AC13 | T3 | e2e test `[013-AC13] lists past duels or offers the first` |
| 013-AC14 | T1 | integration test `[013-AC14] keeps the answers of an interrupted duel` |
| 013-AC15 | T2 | integration test `[013-AC15] refuses a book without text and offers another` |
| 013-AC20 | T6 | integration test `[013-AC20] shows the chosen book to everyone from the first day of the month`; e2e test `[013-AC20] shows the chosen book to everyone from the first day of the month` |
| 013-AC21 | T6 | unit test `[013-AC21] shows the chapters of the week, the exam date and the number of members`; e2e test `[013-AC21] shows the chapters of the week, the exam date and the number of members` |
| 013-AC22 | T6 | integration test `[013-AC22] adds a member and reports the start of every week` |
| 013-AC23 | T6 | e2e test `[013-AC23] shows a comment under the week to signed-in readers` |
| 013-AC24 | T7 | integration test `[013-AC24] opens one attempt of 20 equal questions in the last 3 days for one test` |
| 013-AC25 | T7 | integration test `[013-AC25] shows keys and results only after the month and gives no points` |
| 013-AC26 | T6 | integration test `[013-AC26] moves a finished month with its discussion to the past months` |
| 013-AC27 | T6 | e2e test `[013-AC27] says that no book is chosen, shows past months and asks the owner to choose` |
| 013-AC28 | T6 | integration test `[013-AC28] shows the discussion but neither the book nor the exam when the book is closed` |
| 013-AC29 | T7 | integration test `[013-AC29] keeps an interrupted exam as the same attempt until the month ends` |
| 013-AC16 | T6 | e2e test `[013-AC16] shows a guest the book and the weeks and offers sign-in for the rest` |
| 013-AC17 | T6 | integration test `[013-AC17] refuses a book without text and explains why` |
| 013-AC30 | T4 | integration test `[013-AC30] refuses an empty comment or one over 500 characters and keeps the text`; e2e test `[013-AC30] refuses an empty comment or one over 500 characters and keeps the text` |
| 013-AC31 | T4 | unit test `[013-AC31] finds phones, e-mails and links in a comment and explains the refusal` |
| 013-AC32 | T4 | integration test `[013-AC32] removes the author's own comment` |
| 013-AC33 | T5 | integration test `[013-AC33] passes only the reported comment to admins and the owner` |
| 013-AC34 | T5 | integration test `[013-AC34] hides a comment and tells the author why` |
| 013-AC35 | T4 | e2e test `[013-AC35] offers to write the first comment` |
| 013-AC37 | T4 | integration test `[013-AC37] shows Reader instead of a hidden child's name` |
| 013-AC36 | T5 | integration test `[013-AC36] returns a hidden comment` |
| 013-AC40 | T8 | integration test `[013-AC40] makes the author the creator and gives a link` |
| 013-AC41 | T8 | integration test `[013-AC41] adds a person who agrees by the link` |
| 013-AC42 | T9 | e2e test `[013-AC42] shows a guest the name and returns to the invitation after sign-in` |
| 013-AC43 | T9 | integration test `[013-AC43] shows the pages of the present week and reports its start`; e2e test `[013-AC43] shows the pages of the present week and reports its start` |
| 013-AC44 | T9 | integration test `[013-AC44] shows comments only to members` |
| 013-AC45 | T8 | integration test `[013-AC45] removes a member and does not let him back until the creator does` |
| 013-AC46 | T8 | integration test `[013-AC46] accepts nobody by the old link` |
| 013-AC47 | T8 | integration test `[013-AC47] passes the club to the earliest member and closes it after the last` |
| 013-AC48 | T8 | integration test `[013-AC48] refuses the 51st member` |
| 013-AC49 | T9 | integration test `[013-AC49] ranks members by the rules of the rating and hides a hidden child` |
| 013-AC50 | T9 | integration test `[013-AC50] shows a linked adult the names of the child's clubs only` |
| 013-AC51 | T9 | e2e test `[013-AC51] explains clubs and offers to make one` |
| 013-AC52 | T9 | integration test `[013-AC52] keeps the discussion for a member who may not open the book and says why` |
| 013-AC53 | T8 | integration test `[013-AC53] refuses a club without a name or book` |
| 013-AC54 | T9 | integration test `[013-AC54] starts a new plan with a new book and keeps the discussion` |
| 013-AC60 | T10 | integration test `[013-AC60] gives a short number, tells to write it by hand and counts the owner first`; e2e test `[013-AC60] gives a short number, tells to write it by hand and counts the owner first` |
| 013-AC61 | T10 | integration test `[013-AC61] adds a city and a reader by the number` |
| 013-AC62 | T10 | e2e test `[013-AC62] asks to check a wrong number` |
| 013-AC63 | T10 | integration test `[013-AC63] shows the way with cities, dates and short names`; e2e test `[013-AC63] shows the way with cities, dates and short names` |
| 013-AC64 | T10 | integration test `[013-AC64] does not count the same person twice` |
| 013-AC65 | T10 | integration test `[013-AC65] shows a guest cities and the number of readers without names` |
| 013-AC90 | T11 | e2e test `[013-AC90] shows failure with retry and keeps the text` |
| 013-AC91 | T11 | e2e test `[013-AC91] shows screens and notifications in three languages and leaves comments as written` |
| 013-AC92 | T11 | e2e test `[013-AC92] has no sideways scroll at 360 px and on a computer` |
| 013-AC93 | T11 | integration test `[013-AC93] refuses strangers a club, removing members, hiding comments and choosing the month` |

## Risks
- People can hide a phone number in words. The filter catches the usual forms; complaints cover the rest.
- Two friends can answer a duel together or help each other in the common exam; no prizes and no points make it harmless.
- A small number of readers makes an empty common exam. The owner starts this part when there are enough members.
- This is the last plan and stands on twelve parts that are not written yet; before starting it, its contracts are compared with the real code.

## Log
- 2026-12-30 — created.
