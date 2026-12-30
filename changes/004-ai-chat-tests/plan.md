---
status: approved
change: "004"
spec: changes/004-ai-chat-tests/spec.md
created: 2026-12-30
---

# 004 — Plan

## Approach
AI works in three places: the chat, the question bank and the check of a written answer. The chat model finds pages of the chosen book itself through one search tool, so a question in Russian about a Tajik book works, and only a page it has really received can be linked. Questions are stored per chapter and shared by all readers, which saves money and makes repeated tests fast. The daily limit is a ledger: a spend is reserved before AI starts and removed when AI fails. Guests and readers under 18 pass a safety check first.

## Decisions
- D1 — Chat goes through the Messages API with streaming and one tool, `search_book`; at most three searches per question. Reason: sending the whole book each time is many times dearer. The page link is shown only if the page was returned by the tool and the quoted words are on it.
- D2 — The safety check is a separate structured request before the answer: `ok`, `blocked_topic`, `self_harm`, `personal_data`. Reason: the result decides about the limit (AC23) and later about the message to parents (007), so it must be data, not a guess from the text.
- D3 — The question bank belongs to a chapter text, found by its hash. New attempts take at least 5 (10 in an exam) questions the reader has not seen; when there are not enough, AI adds ten. Reason: AC35 and AC48 follow, and most tests need no AI at all.
- D4 — Every new question is checked: four different answers, a page inside the chapter, a quote found on that page, and a second request solves it without the key; when the two disagree the question is dropped.
- D5 — Right answers never leave the server before an answer is saved; the attempt answers one question at a time.
- D6 — Limit: table `usage` with a unique key per action, spending under a lock on the person's row (ADR-0011). States: reserved, spent; a failed AI call deletes the reservation, a reservation older than 10 minutes is dropped by a job.
- D7 — The guest's device is a random `HttpOnly` cookie. Reason: enough for "one per day" without collecting data about a person.
- D8 — The user text goes to AI without name, phone and e-mail. Reason: children's data.
- D9 — Models by job: `AI_MODEL_CHAT`, `AI_MODEL_TESTS`, `AI_MODEL_SAFETY`, `AI_MODEL_VISION`, all `claude-opus-5-6` until the owner decides otherwise. Tokens per job are recorded so that the owner sees the price.

## Contracts
- Tables: `chats`, `chat_messages` (role, text, book_id, pages, safety, flagged_at), `guest_answers` (device_hash, day), `ai_calls` (job, model, tokens, status), `usage` (user_id, day, kind `question`, `test`; key unique, state), `questions` (chapter_hash, page, text, answers, right, quote, lang), `attempts` (user_id, book_id, kind `chapter`, `exam`, `training`, `quiz`; chapter_id, chapter_hash, question_ids, percent, finished_at), `attempt_answers`, `best_results` (user_id, book_id, chapter_hash or `exam`, percent), `tasks_ai` (topic, text, answer, review).
- Routes: `POST /api/ai/ask` (stream), `GET /api/ai/chat`, `POST /api/ai/messages/[id]/wrong`, `POST /api/ai/guest`, `GET /api/limits`, `POST /api/tests`, `GET /api/tests/[id]`, `POST /api/tests/[id]/answers`, `POST /api/ai/tasks`, `POST /api/ai/tasks/[id]/answer`, `GET /api/me/weak-topics`, `GET /api/owner/ai-errors`.
- `withLimit(userId, kind, key, work)`: reserves, runs, spends or returns.
- `Ai` port adds `answer`, `checkSafety`, `makeQuestions`, `solveQuestion`, `makeTask`, `reviewTask`, `findTopic`.
- Event `safety.flagged { userId, messageId, category }`; nobody listens until 007.

## Files
- Create: `src/db/schema/ai.ts`, `src/db/schema/tests.ts`, `src/server/ai/`, `src/server/limits/`, `src/server/tests/`, `src/app/ai/`, `src/app/tests/`, `src/app/learn/`, `src/app/owner/ai-errors/`.
- Modify: `src/app/books/[id]/page.tsx`, `src/ui/reader/reader.tsx` (Ask AI, Chapter test), `src/app/page.tsx` (guest question).

## Tasks
- [ ] T1 — Add the daily limit ledger with reservation · AC: 004-AC50, 004-AC51, 004-AC54, 004-AC55, 004-AC56 · files: src/db/schema/ai.ts, src/server/limits/limits.ts, src/app/api/limits/route.ts, src/ui/limit-badge.tsx, src/server/limits/limits.test.ts
- [ ] T2 — Add book search for AI and the chat service with checked page links · AC: 004-AC1, 004-AC2, 004-AC3, 004-AC8, 004-AC52 · files: src/server/ai/search-book.ts, src/server/ai/chat.ts, src/server/ports/ai.ts, src/server/ai/claude.ts, src/server/ai/chat.test.ts
- [ ] T3 — Add the safety check and the safe answers for guests and readers under 18 · AC: 004-AC20, 004-AC21, 004-AC22, 004-AC23, 004-AC12 · files: src/server/ai/safety.ts, src/server/ai/prompts/safety.ts, src/server/ai/safety.test.ts, scripts/try-safety.ts
- [ ] T4 — Build the chat screen with history, note about mistakes and examples, and the buttons in the book · AC: 004-AC4, 004-AC5, 004-AC7, 004-AC9 · files: src/app/ai/page.tsx, src/ui/chat/chat.tsx, src/app/api/ai/ask/route.ts, src/app/api/ai/chat/route.ts, e2e/004-chat.spec.ts
- [ ] T5 — Add the wrong-answer mark and the owner's list · AC: 004-AC6 · files: src/server/ai/errors.ts, src/app/api/ai/messages/[id]/wrong/route.ts, src/app/owner/ai-errors/page.tsx, src/server/ai/errors.test.ts
- [ ] T6 — Add the guest question on the main page · AC: 004-AC10, 004-AC11 · files: src/server/ai/guest.ts, src/app/api/ai/guest/route.ts, src/ui/guest-question.tsx, src/server/ai/guest.test.ts
- [ ] T7 — Add the question bank with checks of every question · AC: 004-AC30 · files: src/db/schema/tests.ts, src/server/tests/bank.ts, src/server/ai/make-questions.ts, src/server/tests/bank.test.ts
- [ ] T8 — Add attempts: chapter test, answering, percent, mistakes, continuing · AC: 004-AC30, 004-AC33, 004-AC34, 004-AC35, 004-AC36, 004-AC38, 004-AC39, 004-AC53 · files: src/server/tests/attempts.ts, src/app/api/tests/route.ts, src/app/api/tests/[id]/route.ts, src/app/api/tests/[id]/answers/route.ts, src/app/tests/[id]/page.tsx, src/server/tests/attempts.test.ts, e2e/004-tests.spec.ts
- [ ] T9 — Add the exam and the results on the book page · AC: 004-AC31, 004-AC32, 004-AC37 · files: src/server/tests/exam.ts, src/server/tests/book-results.ts, src/ui/chapter-results.tsx, src/server/tests/exam.test.ts
- [ ] T10 — Keep results of unchanged chapters when a book changes · AC: 004-AC48 · files: src/server/tests/book-results.ts, src/server/tests/versions.test.ts
- [ ] T11 — Add training by topic and the quiz · AC: 004-AC40, 004-AC41, 004-AC47 · files: src/server/tests/training.ts, src/app/learn/page.tsx, src/server/tests/training.test.ts
- [ ] T12 — Add weak topics and the task with a written answer · AC: 004-AC42, 004-AC43, 004-AC46, 004-AC44, 004-AC45 · files: src/server/tests/weak-topics.ts, src/server/ai/tasks.ts, src/app/api/ai/tasks/route.ts, src/app/learn/task/[id]/page.tsx, src/server/tests/weak-topics.test.ts, src/server/ai/tasks.test.ts
- [ ] T13 — Walk every screen, language and failure of this part; direct requests · AC: 004-AC90, 004-AC91, 004-AC92, 004-AC93, 004-AC94 · files: e2e/004-walk.spec.ts, src/server/ai/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 004-AC1 | T2 | integration test `[004-AC1] answers in the language of the question` |
| 004-AC2 | T2 | integration test `[004-AC2] links only a page that was found and holds the quoted words` |
| 004-AC3 | T2 | integration test `[004-AC3] says that the book has no answer and answers without a link` |
| 004-AC8 | T2 | integration test `[004-AC8] says that AI does not see the text of an unread book` |
| 004-AC4 | T4 | integration test `[004-AC4] shows earlier questions and answers`; e2e test `[004-AC4] shows earlier questions and answers` |
| 004-AC5 | T4 | e2e test `[004-AC5] says that AI can be wrong` |
| 004-AC6 | T5 | integration test `[004-AC6] passes a marked question with its answer to the owner`; e2e test `[004-AC6] passes a marked question with its answer to the owner` |
| 004-AC7 | T4 | e2e test `[004-AC7] shows example questions in an empty chat` |
| 004-AC9 | T4 | e2e test `[004-AC9] shows Ask AI and Chapter test in the reader and on the book page` |
| 004-AC10 | T6 | integration test `[004-AC10] gives a guest one answer of at most three sentences and offers to register`; e2e test `[004-AC10] gives a guest one answer of at most three sentences and offers to register` |
| 004-AC11 | T6 | integration test `[004-AC11] refuses the second question of a device on the same Dushanbe day` |
| 004-AC12 | T3 | integration test `[004-AC12] answers a guest in safe mode` |
| 004-AC20 | T3 | integration test `[004-AC20] does not support closed topics and allows school topics` |
| 004-AC21 | T3 | integration test `[004-AC21] answers self-harm with care and advice to go to a close adult` |
| 004-AC22 | T3 | integration test `[004-AC22] neither asks for nor gives personal data and advises to tell an adult` |
| 004-AC23 | T3 | integration test `[004-AC23] does not spend a question on a safe-mode answer` |
| 004-AC30 | T7, T8 | integration test `[004-AC30] gives 10 questions of the chapter with 4 answers and one right`; e2e test `[004-AC30] gives 10 questions of the chapter with 4 answers and one right` |
| 004-AC31 | T9 | integration test `[004-AC31] gives 20 questions over all chapters with text` |
| 004-AC32 | T9 | integration test `[004-AC32] opens the exam after all available chapter tests and lists the missing ones` |
| 004-AC33 | T8 | unit test `[004-AC33] counts the percent and passes from 60` |
| 004-AC34 | T8 | integration test `[004-AC34] shows each mistake with both answers and the page`; e2e test `[004-AC34] shows each mistake with both answers and the page` |
| 004-AC35 | T8 | integration test `[004-AC35] takes at least half new questions and keeps the best result` |
| 004-AC36 | T8 | integration test `[004-AC36] continues an interrupted test on any day without a new spend`; e2e test `[004-AC36] continues an interrupted test on any day without a new spend` |
| 004-AC37 | T9 | e2e test `[004-AC37] shows the best result at every chapter and the exam` |
| 004-AC38 | T8 | integration test `[004-AC38] says that a chapter without text has no test and tells the owner` |
| 004-AC39 | T8 | e2e test `[004-AC39] returns a guest to the same test after sign-in` |
| 004-AC48 | T10 | integration test `[004-AC48] keeps results by chapter text and asks only for changed and new chapters` |
| 004-AC40 | T11 | integration test `[004-AC40] gives 10 questions on a topic and says that they give no points`; e2e test `[004-AC40] gives 10 questions on a topic and says that they give no points` |
| 004-AC47 | T11 | integration test `[004-AC47] says that the topic is not in the book and spends nothing` |
| 004-AC41 | T11 | integration test `[004-AC41] gives 5 quick questions without points` |
| 004-AC42 | T12 | integration test `[004-AC42] gives an exercise on a weak topic`; e2e test `[004-AC42] gives an exercise on a weak topic` |
| 004-AC43 | T12 | integration test `[004-AC43] shows what is right, what is wrong and why` |
| 004-AC46 | T12 | e2e test `[004-AC46] says before the task that no questions are left for its check` |
| 004-AC44 | T12 | unit test `[004-AC44] adds a chapter under 70 percent and removes it from 70` |
| 004-AC45 | T12 | e2e test `[004-AC45] says that there are no weak topics and offers a test` |
| 004-AC50 | T1 | integration test `[004-AC50] gives 10 questions and 2 tests from 00:00 Dushanbe time and carries nothing over` |
| 004-AC51 | T1 | e2e test `[004-AC51] shows what is left and when the limit opens again` |
| 004-AC52 | T2 | integration test `[004-AC52] spends one question after an answer in the chat or a checked task` |
| 004-AC53 | T8 | integration test `[004-AC53] spends one test when a test, an exam or a quiz is made` |
| 004-AC54 | T1 | integration test `[004-AC54] starts nothing new after the limit and leaves the rest of the site open`; e2e test `[004-AC54] starts nothing new after the limit and leaves the rest of the site open` |
| 004-AC55 | T1 | integration test `[004-AC55] returns the reservation when AI fails` |
| 004-AC56 | T1 | integration test `[004-AC56] never gives more than the limit to two parallel requests` |
| 004-AC90 | T13 | integration test `[004-AC90] refuses AI answers and tests of a closed book on a direct request` |
| 004-AC91 | T13 | e2e test `[004-AC91] shows the interface in three languages and questions in the language of the book` |
| 004-AC92 | T13 | e2e test `[004-AC92] has no sideways scroll at 360 px and on a computer` |
| 004-AC93 | T13 | integration test `[004-AC93] refuses another person's chat and results, also to an admin` |
| 004-AC94 | T13 | e2e test `[004-AC94] keeps the typed question and answers after a failure` |

## Risks
- The price: at 10 questions a day per reader, many active readers can cost real money every day. T1 and D9 record the tokens; before opening the site widely the owner chooses models and, if needed, a new limit.
- Tests replace AI with recorded answers, so they prove our rules, not the quality of Tajik answers. `scripts/try-safety.ts` and a list of 30 real questions are run once with the owner's key and shown to him at verify.
- Safe mode reduces harm but no filter is perfect. Anthropic asks sites for minors to disclose AI, check age, filter and watch; this part does it, and a public page about children's data is needed before launch.
- A guest who clears cookies gets another answer; accepted, the answer is short.
- Two tests a day are also spent on the exam; a long book takes many days. This is the owner's rule.

## Log
- 2026-12-30 — created.
