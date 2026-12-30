---
status: approved
change: "011"
spec: changes/011-learn-language/spec.md
created: 2026-12-30
---

# 011 — Plan

## Approach
A lesson is a set of five words with exercises and a quiz, made by AI once for a step of a language, level and explaining language, and reused by every learner at that step. The learner's own part is small: the lesson of the day, answers, repetition dates and scores. Repetition is a pure function over dates. Pronunciation goes to Azure Speech, and the recording exists only in memory while it is scored.

## Decisions
- D1 — Lessons are shared steps: (language, level, explaining language, number). AI gets the words of earlier steps so that it does not repeat them. Reason: the cost does not grow with learners, and everyone gets a checked lesson.
- D2 — All lessons follow the rules for under 18. Reason: one set of lessons serves children and adults, and AC43 cannot be broken by a mistake in age.
- D3 — A lesson is accepted only if it has 5 new words, pinyin for Chinese, at least one exercise per word and 5 quiz questions with one right answer; otherwise AI is asked once more, then AC22 applies.
- D4 — "One lesson a day" is a unique row (person, Dushanbe day of start) for all languages. Reason: two devices cannot start two.
- D5 — Repetition per word: stage 1, 3, 7 days counted from the day of the last right answer; a missed day moves the next ones because they are counted from the real answer; a mistake returns to stage 1. Reason: AC30–AC33 in one function.
- D6 — Pronunciation is scored by Azure Speech (`zh-CN`, `en-US`, `ru-RU`; support checked on 30.12.2026, ADR-0010). The browser sends a WAV up to 10 seconds; the server passes it on and never writes it to disk or logs.
- D7 — Before the rest is built, T1 tries real pronunciation of ten words in each language and shows the owner the scores (condition of the spec).
- D8 — The voice of words is stored through `voiced_pages` of 009 by text and voice.

## Contracts
- Tables: `learners` (user_id, lang `zh`, `en`, `ru`; level `zero`, `some`, `good`; explain_lang), `lessons` (lang, level, explain_lang, n unique; content), `lesson_runs` (user_id, lesson_id, day unique with user_id, answers, finished_at, percent), `learner_words` (user_id, lang, word, reading, translation, stage, due_day, learned_at), `reviews_words` (word_id, day, right), `pronunciations` (user_id, word, percent, day).
- Routes: `GET, PUT /api/lang/learner`, `POST /api/lang/lessons`, `GET /api/lang/lessons/[id]`, `POST /api/lang/lessons/[id]/answers`, `POST /api/lang/pronounce`, `GET /api/lang/review`, `POST /api/lang/review/answers`, `GET /api/lang/results?week=`, `GET /api/family/children/[id]/lang`.
- `Speech` port adds `score({ wav, text, lang }) : { percent, weakSounds } | null`. `Ai.makeLesson(step)`.
- `nextReview(stage, answeredDay, right)`.

## Files
- Create: `src/db/schema/lang.ts`, `src/server/lang/`, `src/app/lang/`, `src/ui/recorder.tsx`, `scripts/try-pronunciation.ts`.
- Modify: `src/server/ports/speech.ts`, `src/app/family/[childId]/page.tsx`, `src/app/family/link/page.tsx` (the child is told that adults see the result).

## Tasks
- [ ] T1 — Try pronunciation scoring in three languages and add it to the Speech port without storing sound · AC: 011-AC95, 011-AC14 · files: scripts/try-pronunciation.ts, src/server/ports/speech.ts, src/app/api/lang/pronounce/route.ts, src/server/lang/pronounce.test.ts
- [ ] T2 — Add the choice of language and level · AC: 011-AC1, 011-AC2, 011-AC3, 011-AC4, 011-AC42 · files: src/db/schema/lang.ts, src/server/lang/learner.ts, src/app/api/lang/learner/route.ts, src/app/lang/page.tsx, src/server/lang/learner.test.ts, e2e/011-lang.spec.ts
- [ ] T3 — Add shared lessons made and checked by AI · AC: 011-AC22, 011-AC43, 011-AC10, 011-AC12 · files: src/server/lang/lessons.ts, src/server/ai/make-lesson.ts, src/server/lang/lessons.test.ts
- [ ] T4 — Add the lesson of the day with answers and continuing · AC: 011-AC20, 011-AC21, 011-AC16 · files: src/server/lang/runs.ts, src/app/api/lang/lessons/route.ts, src/app/api/lang/lessons/[id]/answers/route.ts, src/server/lang/runs.test.ts
- [ ] T5 — Build the lesson screen: words, sound, exercises, quiz, result · AC: 011-AC10, 011-AC11, 011-AC12, 011-AC13, 011-AC17 · files: src/app/lang/lesson/[id]/page.tsx, src/ui/lesson/, e2e/011-lesson.spec.ts
- [ ] T6 — Add speaking into the microphone · AC: 011-AC14, 011-AC15, 011-AC18 · files: src/ui/recorder.tsx, src/ui/lesson/speak.tsx, e2e/011-speak.spec.ts
- [ ] T7 — Add repetition after 1, 3 and 7 days · AC: 011-AC30, 011-AC31, 011-AC32, 011-AC33, 011-AC34, 011-AC35 · files: src/server/lang/repetition.ts, src/server/lang/repetition.test.ts, src/app/api/lang/review/route.ts, src/app/lang/review/page.tsx, e2e/011-review.spec.ts
- [ ] T8 — Add the result of the week for the learner and the linked adult · AC: 011-AC40, 011-AC41, 011-AC44, 011-AC94 · files: src/server/lang/results.ts, src/app/api/lang/results/route.ts, src/app/lang/results/page.tsx, src/app/family/[childId]/page.tsx, src/server/lang/results.test.ts
- [ ] T9 — Walk every screen, language and failure of this part · AC: 011-AC90, 011-AC91, 011-AC92, 011-AC93 · files: e2e/011-walk.spec.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 011-AC1 | T2 | integration test `[011-AC1] remembers the language and level and offers the first lesson`; e2e test `[011-AC1] remembers the language and level and offers the first lesson` |
| 011-AC2 | T2 | integration test `[011-AC2] explains in the language of the site, or in Tajik when it is the one being learned` |
| 011-AC3 | T2 | integration test `[011-AC3] keeps lessons, words and results of two languages apart` |
| 011-AC4 | T2 | integration test `[011-AC4] gives the next new lesson by the new level and keeps learned words` |
| 011-AC10 | T3, T5 | e2e test `[011-AC10] shows 5 new words with translation, reading and Listen` |
| 011-AC11 | T5 | e2e test `[011-AC11] says the word in the learned language` |
| 011-AC12 | T3, T5 | e2e test `[011-AC12] gives an exercise for every word and 5 quiz questions` |
| 011-AC13 | T5 | e2e test `[011-AC13] shows right or wrong with the right answer and an explanation` |
| 011-AC14 | T1, T6 | integration test `[011-AC14] shows the score in percent and what to improve`; e2e test `[011-AC14] shows the score in percent and what to improve` |
| 011-AC15 | T6 | e2e test `[011-AC15] explains the microphone and lets the lesson end without it` |
| 011-AC18 | T6 | integration test `[011-AC18] offers to repeat or skip when speech was not understood and gives no zero`; e2e test `[011-AC18] offers to repeat or skip when speech was not understood and gives no zero` |
| 011-AC16 | T4 | integration test `[011-AC16] keeps an interrupted lesson as the lesson of its first day`; e2e test `[011-AC16] keeps an interrupted lesson as the lesson of its first day` |
| 011-AC17 | T5 | e2e test `[011-AC17] shows the percent, the words and the day of repetition` |
| 011-AC20 | T4 | integration test `[011-AC20] opens the next new lesson at 00:00 Dushanbe time in any language` |
| 011-AC21 | T4 | integration test `[011-AC21] spends no limit on lessons and repetition` |
| 011-AC22 | T3 | integration test `[011-AC22] does not use up the lesson when AI failed` |
| 011-AC30 | T7 | unit test `[011-AC30] puts the words of a lesson into repetition after 1, 3 and 7 days` |
| 011-AC31 | T7 | unit test `[011-AC31] counts a word as learned after a right answer on day 7` |
| 011-AC32 | T7 | unit test `[011-AC32] starts again after a mistake` |
| 011-AC33 | T7 | unit test `[011-AC33] keeps missed words and moves their next days` |
| 011-AC34 | T7 | e2e test `[011-AC34] offers repetition first and lets the lesson start` |
| 011-AC35 | T7 | e2e test `[011-AC35] says that there is nothing to repeat and names the next day` |
| 011-AC40 | T8 | integration test `[011-AC40] shows lessons, new and learned words and the average pronunciation of this and past weeks`; e2e test `[011-AC40] shows lessons, new and learned words and the average pronunciation of this and past weeks` |
| 011-AC41 | T8 | integration test `[011-AC41] shows the same week to a linked adult`; e2e test `[011-AC41] shows the same week to a linked adult` |
| 011-AC42 | T2 | e2e test `[011-AC42] explains how a lesson goes before the first one` |
| 011-AC44 | T8 | e2e test `[011-AC44] tells the adult that there were no lessons, without a choice of language` |
| 011-AC43 | T3 | integration test `[011-AC43] keeps closed topics out of words, examples and exercises` |
| 011-AC90 | T9 | e2e test `[011-AC90] shows failure with retry and keeps the answers` |
| 011-AC91 | T9 | e2e test `[011-AC91] shows screens in three languages` |
| 011-AC92 | T9 | e2e test `[011-AC92] has no sideways scroll at 360 px and on a computer` |
| 011-AC93 | T9 | e2e test `[011-AC93] asks a guest to sign in` |
| 011-AC94 | T8 | integration test `[011-AC94] refuses results to strangers and changes to the adult` |
| 011-AC95 | T1 | integration test `[011-AC95] deletes the recording after scoring and writes it nowhere` |

## Risks
- Mistakes in AI lessons would be shown to everyone at that step. A lesson can be made again by the owner's command, and the first 10 steps of each language are read before opening.
- The service scores a standard pronunciation; children's voices may score lower. T1 tries it.
- A noisy room gives "not understood", which is why AC18 never gives zero.
- Azure needs an account that can be paid; if that fails, the part works without the microphone step until another service is found.

## Log
- 2026-12-30 — created.
