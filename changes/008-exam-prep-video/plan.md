---
status: approved
change: "008"
spec: changes/008-exam-prep-video/spec.md
created: 2026-12-30
---

# 008 — Plan

## Approach
A photo of a task is one more kind of question in the chat of 004: the same limit, the same safety check, the same history. The exam plan is a plain calculation: AI only makes topics where there is no textbook, and the spreading of topics over days is our own tested function. Videos are a small list with a status; YouTube plays in its own player.

## Decisions
- D1 — A photo is made smaller and cleaned on the server, checked for safety together with the picture, then solved in steps with structured output (`steps`, `answer`, `problem`). `problem` set means no spend (AC3).
- D2 — The plan is recalculated by a pure function `spreadTopics(topics, days, today)`, at most two topics a day; the same function runs each night for missed topics. Reason: no AI, no cost, easy to prove.
- D3 — Topics come from confirmed chapters of open textbooks. Topics "without textbook" are made once per subject, grade and exam and stored for everyone, with their question bank and an explanation instead of a page.
- D4 — AI does not watch the video. It reads what YouTube tells about it: title, channel, and with a key also description and length; the admin may paste the video's text. Reason: Claude does not accept video, and Google's AI, which can, forbids services used by people under 18 (ADR-0008). When there is too little to judge, the score is "could not assess" (AC32) and the admin watches it himself.
- D5 — YouTube links are checked through its public oEmbed address, which needs no key; the Data API is used only when `YOUTUBE_API_KEY` is set. The player is `youtube-nocookie.com`.
- D6 — Own videos are MP4 (H.264) up to 500 MB (`MAX_VIDEO_MB`), sent in parts by range requests to signed-in people. The site does not convert video. Reason: conversion is heavy for this computer; phones record a suitable format or the owner exports it.
- D7 — A broken YouTube video is reported by the player's error code and checked again by the server before it is marked. Reason: one reader's bad connection must not mark a good video.

## Contracts
- Tables: `exam_plans` (user_id, exam_kind `university`, `college`, `school`, `own`; title, date, weekdays, status `active`, `closed`), `plan_subjects`, `plan_topics` (plan_id, chapter_id or free_topic_id, day, passed_at, position; no day means "not in time"), `free_topics` (subject_id, grade, exam_kind, title, explanation), `videos` (kind `youtube`, `own`; youtube_id, file_key, subject_id, grade, topic, chapter_id, status `review`, `shown`, `rejected`, `removed`, `broken`; score, score_reason, advice), `chat_messages.photo_key`.
- Routes: `POST /api/ai/photo`, `POST /api/ai/photo/[id]/similar`, `GET /api/ai/photo/[id]/file`, `GET, POST, PATCH, DELETE /api/exam-plan`, `POST /api/exam-plan/topics/[id]/test`, `GET /api/videos`, `GET /api/videos/[id]/file`, `POST /api/videos/[id]/broken`, `GET, POST /api/admin/videos`, `POST /api/admin/videos/[id]/decision`.
- `Ai` port adds `solvePhoto`, `similarTask`, `makeFreeTopics`, `assessVideo`. Port `VideoInfo.lookup(url)`.
- Jobs: `plan.shift` daily 00:05 Dushanbe time, `video.assess`.

## Files
- Create: `src/db/schema/exam.ts`, `src/db/schema/video.ts`, `src/server/exam/`, `src/server/video/`, `src/server/ai/photo.ts`, `src/app/photo/`, `src/app/exam/`, `src/app/video/`, `src/app/admin/videos/`.
- Modify: `src/server/tests/weak-topics.ts`, `src/server/family/warnings.ts`, `src/server/family/child-chat.ts`.

## Tasks
- [ ] T1 — Add the photo of a task: camera or file, checks, cleaning, solution in steps · AC: 008-AC1, 008-AC2, 008-AC3, 008-AC6, 008-AC7, 008-AC25 · files: src/server/ai/photo.ts, src/app/api/ai/photo/route.ts, src/app/photo/page.tsx, src/ui/camera.tsx, src/server/ai/photo.test.ts, e2e/008-photo.spec.ts
- [ ] T2 — Add a similar task and its check · AC: 008-AC4, 008-AC5 · files: src/server/ai/photo.ts, src/app/api/ai/photo/[id]/similar/route.ts, src/server/ai/photo.test.ts
- [ ] T3 — Keep a child's photos in the chat seen by adults and apply safe mode to pictures · AC: 008-AC8, 008-AC9 · files: src/server/ai/photo-safety.ts, src/server/family/child-chat.ts, src/server/ai/photo-safety.test.ts
- [ ] T4 — Write the function that spreads topics over study days · AC: 008-AC14, 008-AC15, 008-AC19 · files: src/server/exam/spread-topics.ts, src/server/exam/spread-topics.test.ts
- [ ] T5 — Add the exam plan: choice of exam, subjects, grades, date and days, topics from books or AI · AC: 008-AC10, 008-AC11, 008-AC12, 008-AC13, 008-AC23, 008-AC24, 008-AC26 · files: src/db/schema/exam.ts, src/server/exam/plans.ts, src/server/exam/topics.ts, src/app/api/exam-plan/route.ts, src/app/exam/new/page.tsx, src/server/exam/plans.test.ts, e2e/008-exam.spec.ts
- [ ] T6 — Add the plan page with the counter, today's topics, their tests and weak topics · AC: 008-AC16, 008-AC17, 008-AC18, 008-AC21 · files: src/app/exam/page.tsx, src/server/exam/topic-test.ts, src/server/tests/weak-topics.ts, src/app/api/exam-plan/topics/[id]/test/route.ts, src/server/exam/topic-test.test.ts, e2e/008-exam.spec.ts
- [ ] T7 — Recount the plan after changes, at night and after the exam · AC: 008-AC20, 008-AC22, 008-AC19 · files: src/server/exam/plans.ts, src/worker/jobs/shift-plans.ts, src/server/exam/recount.test.ts
- [ ] T8 — Add videos: link check, own upload, AI assessment · AC: 008-AC30, 008-AC31, 008-AC32, 008-AC36, 008-AC37, 008-AC39 · files: src/db/schema/video.ts, src/server/ports/video-info.ts, src/server/video/videos.ts, src/server/ai/assess-video.ts, src/app/api/admin/videos/route.ts, src/app/admin/videos/page.tsx, src/server/video/videos.test.ts, e2e/008-video.spec.ts
- [ ] T9 — Add decisions about videos · AC: 008-AC33, 008-AC34, 008-AC35, 008-AC38 · files: src/server/video/decide.ts, src/app/api/admin/videos/[id]/decision/route.ts, src/server/video/decide.test.ts
- [ ] T10 — Add watching: list, filters, player, suggestion for a weak topic, broken videos · AC: 008-AC40, 008-AC41, 008-AC42, 008-AC43, 008-AC44, 008-AC45 · files: src/app/api/videos/route.ts, src/app/api/videos/[id]/broken/route.ts, src/app/video/page.tsx, src/app/video/[id]/page.tsx, src/ui/youtube-player.tsx, src/server/video/watch.ts, src/server/video/watch.test.ts, e2e/008-video.spec.ts
- [ ] T11 — Walk every screen, language and failure of this part; direct requests · AC: 008-AC90, 008-AC91, 008-AC92, 008-AC93 · files: e2e/008-walk.spec.ts, src/server/video/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 008-AC1 | T1 | integration test `[008-AC1] shows the solution in steps and the answer`; e2e test `[008-AC1] shows the solution in steps and the answer` |
| 008-AC2 | T1 | integration test `[008-AC2] spends one question for a solved photo` |
| 008-AC3 | T1 | integration test `[008-AC3] asks for a new photo when no task is seen and spends nothing` |
| 008-AC4 | T2 | integration test `[008-AC4] offers a similar task after the solution`; e2e test `[008-AC4] offers a similar task after the solution` |
| 008-AC5 | T2 | integration test `[008-AC5] checks the reader's answer and spends one question` |
| 008-AC6 | T1 | e2e test `[008-AC6] explains how to allow the camera and lets a ready picture be chosen` |
| 008-AC7 | T1 | integration test `[008-AC7] names the reason and the size for a wrong or large file` |
| 008-AC8 | T3 | integration test `[008-AC8] saves the photo and the answer in the chat that linked adults see` |
| 008-AC9 | T3 | integration test `[008-AC9] answers a dangerous topic as in the chat, warns the adults and spends nothing` |
| 008-AC25 | T1 | e2e test `[008-AC25] says before sending that no questions are left and when they return` |
| 008-AC10 | T5 | integration test `[008-AC10] shows which topics to take on which day`; e2e test `[008-AC10] shows which topics to take on which day` |
| 008-AC11 | T5 | e2e test `[008-AC11] offers university, college, school or an own exam` |
| 008-AC12 | T5 | integration test `[008-AC12] takes chapters of open textbooks and marks AI topics as without textbook` |
| 008-AC13 | T5 | integration test `[008-AC13] refuses no subject, a date not after today and no study days` |
| 008-AC14 | T4 | unit test `[008-AC14] puts topics only on the chosen weekdays` |
| 008-AC15 | T4 | unit test `[008-AC15] puts two topics a day in the order of the book and lists the rest` |
| 008-AC16 | T6 | e2e test `[008-AC16] shows the days left and the topics of today` |
| 008-AC17 | T6 | integration test `[008-AC17] gives 10 questions for one test and an explanation for a topic without a textbook` |
| 008-AC18 | T6 | integration test `[008-AC18] marks a topic as passed from 60 percent` |
| 008-AC19 | T4, T7 | unit test `[008-AC19] moves a missed topic to the next study days or to the list` |
| 008-AC20 | T7 | integration test `[008-AC20] recounts after a change and keeps passed topics` |
| 008-AC21 | T6 | integration test `[008-AC21] lists weak topics under 70 percent, the weakest first` |
| 008-AC22 | T7 | integration test `[008-AC22] closes the plan after the exam day and shows how many topics were passed` |
| 008-AC23 | T5 | integration test `[008-AC23] offers to change or close the present plan instead of a second` |
| 008-AC24 | T5 | e2e test `[008-AC24] explains the plan and offers to choose an exam` |
| 008-AC26 | T5 | integration test `[008-AC26] spends no limit on making or recounting a plan` |
| 008-AC30 | T8 | integration test `[008-AC30] saves a link for review with a score from 1 to 10 and an explanation`; e2e test `[008-AC30] saves a link for review with a score from 1 to 10 and an explanation` |
| 008-AC31 | T8 | integration test `[008-AC31] refuses a link that is not a video, is deleted or may not be shown elsewhere` |
| 008-AC32 | T8 | integration test `[008-AC32] says that AI could not assess and leaves the decision to the admin` |
| 008-AC33 | T9 | integration test `[008-AC33] shows an approved video with the advice, or without it when there is none` |
| 008-AC34 | T9 | integration test `[008-AC34] keeps a rejected video away from readers` |
| 008-AC35 | T9 | integration test `[008-AC35] shows a video under review only to admins and the owner` |
| 008-AC36 | T8 | integration test `[008-AC36] shows an uploaded own lesson to readers at once` |
| 008-AC37 | T8 | integration test `[008-AC37] names the reason and the size of a bad video file and keeps the fields`; e2e test `[008-AC37] names the reason and the size of a bad video file and keeps the fields` |
| 008-AC38 | T9 | integration test `[008-AC38] removes a video from readers` |
| 008-AC39 | T8 | e2e test `[008-AC39] says that no videos wait for review` |
| 008-AC40 | T10 | e2e test `[008-AC40] shows a YouTube video in its own player on the page` |
| 008-AC41 | T10 | integration test `[008-AC41] filters approved videos by subject, grade and topic` |
| 008-AC42 | T10 | integration test `[008-AC42] offers a video for a weak topic and says why`; e2e test `[008-AC42] offers a video for a weak topic and says why` |
| 008-AC43 | T10 | integration test `[008-AC43] tells the reader about a video that does not open and marks it for admins`; e2e test `[008-AC43] tells the reader about a video that does not open and marks it for admins` |
| 008-AC44 | T10 | e2e test `[008-AC44] offers a test or a question when there is no video` |
| 008-AC45 | T10 | e2e test `[008-AC45] returns a guest to the video, the plan or the photo after sign-in` |
| 008-AC90 | T11 | e2e test `[008-AC90] shows failure with retry and spends nothing` |
| 008-AC91 | T11 | e2e test `[008-AC91] shows screens in three languages` |
| 008-AC92 | T11 | e2e test `[008-AC92] has no sideways scroll at 360 px and on a computer` |
| 008-AC93 | T11 | integration test `[008-AC93] refuses adding, approving and removing videos without rights` |

## Risks
- AI judges a video by its description, not by watching. The owner must know this: a nice title can hide a weak lesson, so the admin still watches before approving.
- YouTube works only where the reader's internet allows it.
- Solutions of hard photos can be wrong; the note "AI can be wrong" stays on the page.
- Topics without a textbook are AI's own list and not an official programme; the mark is always visible.
- Own videos take disk space and traffic; before launch the owner needs a storage plan.

## Log
- 2026-12-30 — created.
