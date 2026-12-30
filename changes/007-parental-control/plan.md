---
status: approved
change: "007"
spec: changes/007-parental-control/spec.md
created: 2026-12-30
---

# 007 — Plan

## Approach
A link between an adult and a child is a row with its order; everything an adult may see or change is checked against it. Bans and permissions of adults become facts for the one access function of 001, so reading, AI, tests, purchase and everything later obey them. What the adult sees is built from data that already exists: reading days, results, chat. Warnings listen to the safety result of 004.

## Decisions
- D1 — Order of rules in `decideBookAccess`: status, sign-in, ban of any adult, age (unless an adult allowed it), payment. A ban of a category is lifted for one book only by the same adult who set it. Reason: AC52, AC54, AC55, AC56 in one tested table.
- D2 — Under 18 is checked by the birth date on every request, so at 18 the bans stop at midnight by themselves; a daily job only unlinks and sends messages.
- D3 — The 6-digit code is stored as a hash, one active code per child, 10 minutes, one use; mistakes are counted per adult.
- D4 — A child's own login is kept in `users.login`, is folded to lower case, 3–30 letters, digits, dot or underline, and cannot look like a phone or an e-mail. Reason: one sign-in field serves all three.
- D5 — The number confirmed by SMS is the adult's account phone. The code rules and counters of 001 are reused.
- D6 — A closed book leaves the screen within a minute through the reading report of 003, which already answers with the access state every 30 seconds.
- D7 — Chat for an adult: only messages after the link's date; the child's chat shows who sees it.
- D8 — The report link is a random 256-bit token; the database keeps only its hash. The child sees the address when it is made and makes a new one if it is lost. The page has `noindex` and no personal data.
- D9 — An admin helps through a search by phone that returns only "account exists" and "number confirmed" and a button to send the code.
- D10 — The family tree is counted from completions (005) of the books the family chose; nothing extra is stored but the choice.

## Contracts
- Tables: `users` gets `login`, `phone_confirmed_at`, `created_by_parent`; `family_links` (adult_id, child_id, created_at, ended_at), `link_codes` (child_id, code_hash, expires_at, used_at), `link_code_tries`, `parent_rules` (adult_id, child_id, target `book`, `category`, `all_older`; effect `close`, `open`), `permission_requests` (child_id, book_id, adult_id, kind `age`, `ban`; status, decided_by, day), `hidden_names` (adult_id, child_id), `weekly_report_off`, `report_links` (child_id, token_hash, ended_at), `family_books` (link_id, book_id).
- Access reasons added: `closed_by_adult` with who closed it. `requireChildOf(adultId, childId)`.
- Routes: under `/api/family`: `phone`, `code`, `link`, `children`, `children/[id]`, `children/[id]/password`, `children/[id]/unlink`, `children/[id]/birth-date`, `children/[id]/rules`, `children/[id]/chat`, `children/[id]/overview`, `children/[id]/name`, `requests`, `requests/[id]`, `report-link`, `books`; `GET /api/reports/[token]`; `POST /api/admin/help/recovery`.
- Notification kinds: `linked`, `unlinked`, `permission_asked`, `permission_answer`, `child_topic`, `child_urgent`, `weekly_report`, `turned_18`. `child_urgent` cannot be switched off.
- Jobs: `family.birthdays` daily 00:05, `family.weeklyReport` Monday 09:00, Dushanbe time.

## Files
- Create: `src/db/schema/family.ts`, `src/server/family/`, `src/app/family/`, `src/app/report/[token]/`, `src/app/admin/help/`.
- Modify: `src/server/access/book-access.ts`, `src/server/accounts/login.ts`, `src/server/accounts/birth-date.ts`, `src/server/accounts/public-name.ts`, `src/server/ai/safety.ts`, `src/ui/chat/chat.tsx`.

## Tasks
- [ ] T1 — Confirm the adult's phone by SMS and check the age of 18 · AC: 007-AC1, 007-AC2, 007-AC4, 007-AC5 · files: src/db/schema/family.ts, src/server/family/adult.ts, src/app/api/family/phone/route.ts, src/app/family/page.tsx, src/server/family/adult.test.ts
- [ ] T2 — Add the link by a 6-digit code · AC: 007-AC10, 007-AC11, 007-AC12, 007-AC13, 007-AC14, 007-AC18 · files: src/server/family/link.ts, src/app/api/family/code/route.ts, src/app/api/family/link/route.ts, src/app/family/link/page.tsx, src/server/family/link.test.ts, e2e/007-link.spec.ts
- [ ] T3 — Add the list of children, switching, and life without a parent · AC: 007-AC15, 007-AC16, 007-AC17 · files: src/server/family/children.ts, src/app/api/family/children/route.ts, src/ui/child-switch.tsx, src/server/family/children.test.ts
- [ ] T4 — Add accounts made by a parent: login, password, sign-in · AC: 007-AC20, 007-AC21, 007-AC22, 007-AC23 · files: src/server/family/child-account.ts, src/server/accounts/login.ts, src/app/api/family/children/[id]/password/route.ts, src/app/family/new-child/page.tsx, src/server/family/child-account.test.ts
- [ ] T5 — Add unlinking and the age of 18 · AC: 007-AC24, 007-AC30, 007-AC31, 007-AC32, 007-AC33 · files: src/server/family/unlink.ts, src/worker/jobs/birthdays.ts, src/app/api/family/children/[id]/unlink/route.ts, src/server/family/unlink.test.ts
- [ ] T6 — Move the right on the birth date to the first adult · AC: 007-AC40, 007-AC41, 007-AC42, 007-AC43, 007-AC44, 007-AC45 · files: src/server/family/birth-date.ts, src/server/accounts/birth-date.ts, src/app/api/family/children/[id]/birth-date/route.ts, src/server/family/birth-date.test.ts
- [ ] T7 — Add bans and permissions and put them into the access decision · AC: 007-AC50, 007-AC52, 007-AC53, 007-AC54, 007-AC55, 007-AC56, 007-AC57, 007-AC51 · files: src/server/family/rules.ts, src/server/access/book-access.ts, src/app/api/family/children/[id]/rules/route.ts, src/app/family/[childId]/access/page.tsx, src/server/access/book-access.test.ts, src/server/family/rules.test.ts, e2e/007-access.spec.ts
- [ ] T8 — Add requests for permission · AC: 007-AC60, 007-AC61, 007-AC62, 007-AC63, 007-AC64, 007-AC65, 007-AC66 · files: src/server/family/requests.ts, src/app/api/family/requests/route.ts, src/app/api/family/requests/[id]/route.ts, src/ui/ask-permission.tsx, src/server/family/requests.test.ts, e2e/007-requests.spec.ts
- [ ] T9 — Add the child's page for the adult · AC: 007-AC70, 007-AC71 · files: src/server/family/overview.ts, src/app/api/family/children/[id]/overview/route.ts, src/app/family/[childId]/page.tsx, src/server/family/overview.test.ts, e2e/007-parent.spec.ts
- [ ] T10 — Add the child's chat for the adult and the warnings · AC: 007-AC72, 007-AC73, 007-AC74, 007-AC75, 007-AC76 · files: src/server/family/child-chat.ts, src/server/family/warnings.ts, src/app/family/[childId]/chat/page.tsx, src/ui/chat/chat.tsx, src/server/family/warnings.test.ts
- [ ] T11 — Hide the child's name in the rating · AC: 007-AC77, 007-AC67 · files: src/server/accounts/public-name.ts, src/app/api/family/children/[id]/name/route.ts, src/server/accounts/public-name.test.ts
- [ ] T12 — Send the weekly report · AC: 007-AC78, 007-AC79 · files: src/server/family/weekly-report.ts, src/worker/jobs/weekly-report.ts, src/server/family/weekly-report.test.ts
- [ ] T13 — Add the report by link · AC: 007-AC80, 007-AC81, 007-AC82, 007-AC83, 007-AC84, 007-AC85 · files: src/server/family/report-link.ts, src/app/api/family/report-link/route.ts, src/app/report/[token]/page.tsx, src/server/family/report-link.test.ts, e2e/007-report.spec.ts
- [ ] T14 — Add Family reads and the family tree · AC: 007-AC90, 007-AC91, 007-AC92, 007-AC93, 007-AC94 · files: src/server/family/family-reading.ts, src/app/api/family/books/route.ts, src/app/family/reading/page.tsx, src/server/family/family-reading.test.ts
- [ ] T15 — Add the admin's help with sign-in · AC: 007-AC100, 007-AC101 · files: src/server/accounts/admin-help.ts, src/app/api/admin/help/recovery/route.ts, src/app/admin/help/page.tsx, src/server/accounts/admin-help.test.ts
- [ ] T16 — Walk every screen, language and failure of this part; direct requests · AC: 007-AC110, 007-AC111, 007-AC112, 007-AC113, 007-AC114 · files: e2e/007-walk.spec.ts, src/server/family/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 007-AC1 | T1 | integration test `[007-AC1] confirms an adult's phone by a code`; e2e test `[007-AC1] confirms an adult's phone by a code` |
| 007-AC2 | T1 | integration test `[007-AC2] refuses a parent under 18 and explains why` |
| 007-AC4 | T1 | integration test `[007-AC4] handles a wrong or late code and a failed SMS by the rules of recovery` |
| 007-AC5 | T1 | integration test `[007-AC5] refuses a number that belongs to another account` |
| 007-AC10 | T2 | integration test `[007-AC10] tells the child what adults will see and shows a code with the time left`; e2e test `[007-AC10] tells the child what adults will see and shows a code with the time left` |
| 007-AC11 | T2 | integration test `[007-AC11] refuses a used code or one older than 10 minutes` |
| 007-AC12 | T2 | integration test `[007-AC12] links both accounts and shows each the other`; e2e test `[007-AC12] links both accounts and shows each the other` |
| 007-AC13 | T2 | integration test `[007-AC13] pauses the adult for 15 minutes after 5 wrong codes` |
| 007-AC14 | T2 | integration test `[007-AC14] refuses a fourth adult` |
| 007-AC15 | T3 | e2e test `[007-AC15] lists several children and switches between them` |
| 007-AC16 | T3 | integration test `[007-AC16] lets a child without adults use the site by the age rules` |
| 007-AC17 | T3 | e2e test `[007-AC17] explains where the child finds the code` |
| 007-AC18 | T2 | integration test `[007-AC18] gives no code to a person of 18 or older` |
| 007-AC20 | T4 | integration test `[007-AC20] creates a linked child account with a login`; e2e test `[007-AC20] creates a linked child account with a login` |
| 007-AC21 | T4 | integration test `[007-AC21] reports a taken login and keeps the other fields` |
| 007-AC22 | T4 | integration test `[007-AC22] signs the child in by login on the usual page`; e2e test `[007-AC22] signs the child in by login on the usual page` |
| 007-AC23 | T4 | integration test `[007-AC23] accepts only the new password set by the adult and ends other sessions` |
| 007-AC24 | T5 | integration test `[007-AC24] asks for a phone or e-mail before the last adult leaves such a child` |
| 007-AC30 | T5 | integration test `[007-AC30] removes the adult's bans and permissions and keeps the child's data` |
| 007-AC31 | T5 | integration test `[007-AC31] does not let a child unlink and explains why` |
| 007-AC32 | T5 | integration test `[007-AC32] ends the control at 18 and tells everyone` |
| 007-AC33 | T5 | integration test `[007-AC33] asks an 18-year-old without contacts for them and leaves the first adult only the password`; e2e test `[007-AC33] asks an 18-year-old without contacts for them and leaves the first adult only the password` |
| 007-AC40 | T6 | integration test `[007-AC40] takes the first adult's date as true and recounts the books` |
| 007-AC41 | T6 | integration test `[007-AC41] shows the date to other adults without changing it`; e2e test `[007-AC41] shows the date to other adults without changing it` |
| 007-AC42 | T6 | integration test `[007-AC42] refuses a date in the future or of 18 years and more` |
| 007-AC43 | T6 | integration test `[007-AC43] passes the right to the next adult when the first leaves` |
| 007-AC44 | T6 | e2e test `[007-AC44] sends a linked child to the first adult and not to the admin` |
| 007-AC45 | T6 | integration test `[007-AC45] closes an open request to the admin after linking` |
| 007-AC50 | T7 | integration test `[007-AC50] closes a book or category for reading, AI, tests and buying at once` |
| 007-AC51 | T7 | e2e test `[007-AC51] shows within a minute that an adult closed the open book and keeps the place` |
| 007-AC52 | T7 | integration test `[007-AC52] opens one older book and keeps other bans and payment` |
| 007-AC53 | T7 | integration test `[007-AC53] warns about 18+ and new books and opens all older books after confirmation`; e2e test `[007-AC53] warns about 18+ and new books and opens all older books after confirmation` |
| 007-AC54 | T7 | unit test `[007-AC54] keeps a book closed while any adult closes it and says who` |
| 007-AC55 | T7 | unit test `[007-AC55] removes only the adult's own ban` |
| 007-AC56 | T7 | unit test `[007-AC56] puts an opened book above a closed category of the same adult` |
| 007-AC57 | T7 | integration test `[007-AC57] takes back only the adult's own permission for all older books` |
| 007-AC60 | T8 | integration test `[007-AC60] sends a request about an older book to all adults`; e2e test `[007-AC60] sends a request about an older book to all adults` |
| 007-AC61 | T8 | integration test `[007-AC61] sends a request about a banned book to each adult who closed it` |
| 007-AC62 | T8 | integration test `[007-AC62] lifts the limit, tells the child and names what is still missing` |
| 007-AC63 | T8 | integration test `[007-AC63] keeps the book closed after a refusal and allows a new request the next day` |
| 007-AC64 | T8 | e2e test `[007-AC64] shows that the request is sent and refuses a second` |
| 007-AC65 | T8 | integration test `[007-AC65] closes the request for all after one answer` |
| 007-AC66 | T8 | e2e test `[007-AC66] offers to connect a parent when nobody is linked` |
| 007-AC70 | T9 | integration test `[007-AC70] shows days, time, books, results and weak topics of the week`; e2e test `[007-AC70] shows days, time, books, results and weak topics of the week` |
| 007-AC71 | T9 | e2e test `[007-AC71] says that the child has not read yet and offers a first book` |
| 007-AC72 | T10 | integration test `[007-AC72] shows the chat only from the moment of linking` |
| 007-AC73 | T10 | e2e test `[007-AC73] tells the child that adults see the chat` |
| 007-AC74 | T10 | integration test `[007-AC74] warns all linked adults about a closed topic with time and link` |
| 007-AC75 | T10 | integration test `[007-AC75] sends an urgent warning about self-harm with advice to talk now` |
| 007-AC76 | T10 | integration test `[007-AC76] warns nobody without a link and keeps safe mode` |
| 007-AC77 | T11 | integration test `[007-AC77] shows Reader to others and the name to the child and the adults` |
| 007-AC67 | T11 | integration test `[007-AC67] returns the name when no adult hides it any more` |
| 007-AC78 | T12 | integration test `[007-AC78] reports last week to every adult on Monday at 9:00` |
| 007-AC79 | T12 | integration test `[007-AC79] stops the report only for the adult who switched it off` |
| 007-AC80 | T13 | e2e test `[007-AC80] shows time, books and results without sign-in` |
| 007-AC81 | T13 | integration test `[007-AC81] shows no chat, phone, birth date or city and changes nothing` |
| 007-AC82 | T13 | integration test `[007-AC82] stops at once after switching off` |
| 007-AC83 | T13 | integration test `[007-AC83] ends the old link when a new one is made` |
| 007-AC84 | T13 | integration test `[007-AC84] shows adults that a link works and lets them end it`; e2e test `[007-AC84] shows adults that a link works and lets them end it` |
| 007-AC85 | T13 | integration test `[007-AC85] answers a wrong link without the child's name` |
| 007-AC90 | T14 | integration test `[007-AC90] shows a common book with the progress of both`; e2e test `[007-AC90] shows a common book with the progress of both` |
| 007-AC91 | T14 | integration test `[007-AC91] grows a branch when the child and one adult have read the book` |
| 007-AC92 | T14 | integration test `[007-AC92] counts an earlier reading and waits for the second` |
| 007-AC93 | T14 | integration test `[007-AC93] says who needs own access to a paid book` |
| 007-AC94 | T14 | e2e test `[007-AC94] offers to choose the first book` |
| 007-AC100 | T15 | integration test `[007-AC100] finds an account by phone and sends the recovery code to it`; e2e test `[007-AC100] finds an account by phone and sends the recovery code to it` |
| 007-AC101 | T15 | integration test `[007-AC101] shows the admin no password, code, chat or reading of a child` |
| 007-AC110 | T16 | e2e test `[007-AC110] shows failure with retry and keeps the old bans` |
| 007-AC111 | T16 | e2e test `[007-AC111] shows screens, reports and notifications in three languages` |
| 007-AC112 | T16 | e2e test `[007-AC112] has no sideways scroll at 360 px and on a computer` |
| 007-AC113 | T16 | integration test `[007-AC113] refuses strangers a child's data and rules` |
| 007-AC114 | T16 | integration test `[007-AC114] refuses a child lifting a ban or unlinking, and an adult changing another's ban or the date` |

## Risks
- Real SMS is needed for parents outside localhost; until then the code is read on `/dev/outbox`.
- The rules of bans are the most tangled place of the site. The table test of T7 covers all pairs of rules of two adults with age and payment.
- A child can still make a second account with an older birth date. The site cannot check documents; accepted.
- An urgent warning is only as good as the AI check. It is not a rescue service, and the text for parents says to talk to the child now.

## Log
- 2026-12-30 — created.
