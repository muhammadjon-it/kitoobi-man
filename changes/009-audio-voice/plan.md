---
status: approved
change: "009"
spec: changes/009-audio-voice/spec.md
created: 2026-12-30
---

# 009 — Plan

## Approach
The first task chooses the voices, because a bad Tajik voice would spoil the whole part. Both kinds of sound, the owner's recording and the AI voice, use one player that lives above the pages, so sound goes on while the person moves around the site. An AI page is made sentence by sentence, starts playing after the first one and is stored for everyone.

## Decisions
- D1 — Voices follow ADR-0010. T1 makes samples of the same Tajik passages with every service found, checks price, payment from Tajikistan and whether children may use it, and the owner chooses. No other task starts before that answer.
- D2 — A voiced page is one MP3 plus a list of sentence start times, stored by the hash of text, language and voice. Reason: a new version with the same page text costs nothing, a changed page is voiced again (AC24, AC25).
- D3 — The page is synthesized sentence by sentence; the first listener gets sentences as they are ready, two listeners at once share one job. Reason: fast start and the exact place for highlighting.
- D4 — One `<audio>` element in the shell with the Media Session controls. Reason: phones keep a playing audio element alive with the screen off and show it on the lock screen; the next page is loaded before the present one ends.
- D5 — Sound is sent in parts by a route that checks access on every part; the player also stops when the reading report of 003 says the book is closed. Reason: AC30, AC31, no file to download.
- D6 — Listening time goes through the same report as reading, with `source: 'audio'`; the server never credits more than the clock (003 D5), so an open page and sound count once.
- D7 — The owner's recording is MP3 or M4A, one file per chapter, up to 200 MB (`MAX_AUDIO_MB`), tied to a version of the book.
- D8 — Only pages that somebody listens to are voiced. Reason: no money for unread pages.

## Contracts
- Tables: `audiobooks` (book_id, version_id, has_permission, status `draft`, `shown`, `hidden`), `audio_chapters` (audiobook_id, chapter_n, file_key, seconds), `voiced_pages` (text_hash, lang, voice, file_key, sentences, status), `voice_checks` (lang, voice, confirmed_at, wrong_words), `audio_positions` (user_id, book_id, source `record`, `voice`; chapter_n or page, second, saved_at), `reader_settings` gets `audio_speed`.
- Routes: `GET /api/books/[id]/audio`, `GET /api/books/[id]/audio/chapters/[n]`, `POST /api/books/[id]/voice/[page]`, `GET /api/books/[id]/voice/[page]`, `PUT /api/books/[id]/audio/position`, under `/api/owner`: `books/[id]/audiobook`, `voice-check`.
- `Speech` port: `speak({ text, lang }) : { audio, seconds }`; `voiceFor(lang)` returns nothing for Tajik until the owner's confirmation.
- Job `voice.page { textHash }`.

## Files
- Create: `src/db/schema/audio.ts`, `src/server/audio/`, `src/server/ports/speech.ts`, `src/ui/player/`, `src/app/listen/[id]/`, `src/app/owner/books/[id]/audio/`, `src/app/owner/voice/`, `scripts/voice-samples.ts`, `docs/voice-samples.md`.
- Modify: `src/server/reading/report.ts`, `src/ui/shell.tsx`, `src/ui/reader/reader.tsx`, `src/app/books/[id]/page.tsx`.

## Tasks
- [ ] T1 — Make voice samples, compare services and add the voice check for the owner · AC: 009-AC28, 009-AC22 · files: scripts/voice-samples.ts, docs/voice-samples.md, src/server/ports/speech.ts, src/server/audio/voice-check.ts, src/app/owner/voice/page.tsx, src/data/tajik-voice-check.ts, src/server/audio/voice-check.test.ts
- [ ] T2 — Add the owner's audiobook: chapter files, permission, publish, hide, new version · AC: 009-AC1, 009-AC2, 009-AC3, 009-AC4, 009-AC6 · files: src/db/schema/audio.ts, src/server/audio/audiobooks.ts, src/app/api/owner/books/[id]/audiobook/route.ts, src/app/owner/books/[id]/audio/page.tsx, src/server/audio/audiobooks.test.ts, e2e/009-owner.spec.ts
- [ ] T3 — Send sound in parts with an access check · AC: 009-AC30 · files: src/server/audio/stream.ts, src/app/api/books/[id]/audio/chapters/[n]/route.ts, src/server/audio/stream.test.ts
- [ ] T4 — Build the player: place, pause, speed, sleep timer, chapters, lock screen · AC: 009-AC10, 009-AC11, 009-AC12, 009-AC13, 009-AC14, 009-AC15, 009-AC17, 009-AC33 · files: src/ui/player/player.tsx, src/ui/player/player-store.ts, src/ui/player/player-store.test.ts, src/app/listen/[id]/page.tsx, src/server/audio/position.ts, src/app/api/books/[id]/audio/position/route.ts, e2e/009-player.spec.ts
- [ ] T5 — Handle a lost connection, the end of access and two hours without action · AC: 009-AC16, 009-AC31, 009-AC43 · files: src/ui/player/guards.ts, src/ui/player/guards.test.ts, e2e/009-player.spec.ts
- [ ] T6 — Voice pages by AI, store them and share between readers · AC: 009-AC23, 009-AC24, 009-AC25, 009-AC26, 009-AC27 · files: src/server/audio/voice-pages.ts, src/server/audio/sentences.ts, src/worker/jobs/voice-page.ts, src/app/api/books/[id]/voice/[page]/route.ts, src/server/audio/voice-pages.test.ts, src/server/audio/sentences.test.ts
- [ ] T7 — Read along in the reader: start from the page or the selection, highlight, turn pages · AC: 009-AC20, 009-AC21, 009-AC29 · files: src/ui/reader/read-along.tsx, src/ui/reader/read-along.test.ts, e2e/009-voice.spec.ts
- [ ] T8 — Show Listen where there is sound · AC: 009-AC5, 009-AC90 · files: src/server/audio/available.ts, src/app/books/[id]/page.tsx, src/server/audio/available.test.ts, e2e/009-player.spec.ts
- [ ] T9 — Count listening as reading · AC: 009-AC32, 009-AC40, 009-AC41, 009-AC42 · files: src/server/reading/report.ts, src/server/audio/finish.ts, src/server/audio/finish.test.ts
- [ ] T10 — Walk every screen and language of this part; direct requests · AC: 009-AC91, 009-AC92, 009-AC93 · files: e2e/009-walk.spec.ts, src/server/audio/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 009-AC1 | T2 | integration test `[009-AC1] publishes an audiobook with all chapters and permission`; e2e test `[009-AC1] publishes an audiobook with all chapters and permission` |
| 009-AC2 | T2 | integration test `[009-AC2] refuses without a chapter or permission and says what is missing` |
| 009-AC3 | T2 | integration test `[009-AC3] names the reason and the size of a bad file and keeps uploaded chapters` |
| 009-AC4 | T2 | integration test `[009-AC4] hides the audiobook and leaves the book` |
| 009-AC5 | T8 | integration test `[009-AC5] offers the recording first and lets the AI voice be chosen`; e2e test `[009-AC5] offers the recording first and lets the AI voice be chosen` |
| 009-AC6 | T2 | integration test `[009-AC6] keeps the recording with a mark of its version and reminds the owner` |
| 009-AC10 | T4 | integration test `[009-AC10] plays from the last place on any device`; e2e test `[009-AC10] plays from the last place on any device` |
| 009-AC11 | T4 | e2e test `[009-AC11] pauses and remembers the place` |
| 009-AC12 | T4 | e2e test `[009-AC12] changes the speed and remembers it` |
| 009-AC13 | T4 | unit test `[009-AC13] stops after 15, 30, 45 or 60 minutes` |
| 009-AC14 | T4 | e2e test `[009-AC14] goes on with the screen off or in another application and stops from the lock screen, checked by hand on a phone`; browser walk: goes on with the screen off or in another application and stops from the lock screen, checked by hand on a phone |
| 009-AC15 | T4 | unit test `[009-AC15] pauses and saves the place when the system interrupts the sound` |
| 009-AC16 | T5 | e2e test `[009-AC16] plays what is loaded, pauses, says there is no connection and goes on later` |
| 009-AC17 | T4 | e2e test `[009-AC17] plays from a chosen chapter or time` |
| 009-AC20 | T7 | e2e test `[009-AC20] reads from the open page or the selected place in the language of the book` |
| 009-AC21 | T7 | e2e test `[009-AC21] highlights the sounding sentence and turns the page` |
| 009-AC28 | T1 | integration test `[009-AC28] plays the control words and passages and saves "sounds right" or the wrong words`; e2e test `[009-AC28] plays the control words and passages and saves "sounds right" or the wrong words` |
| 009-AC29 | T7 | integration test `[009-AC29] makes the page where the voice stopped the reading place` |
| 009-AC22 | T1 | integration test `[009-AC22] offers no Tajik voice before the owner's confirmation` |
| 009-AC23 | T6 | integration test `[009-AC23] says that the voice is being prepared and starts with the first ready part`; e2e test `[009-AC23] says that the voice is being prepared and starts with the first ready part` |
| 009-AC24 | T6 | integration test `[009-AC24] plays the stored page to another reader without a new request` |
| 009-AC25 | T6 | integration test `[009-AC25] voices a new version by its new text` |
| 009-AC26 | T6 | integration test `[009-AC26] says that a page without text cannot be voiced and offers the next` |
| 009-AC27 | T6 | integration test `[009-AC27] reports a failed service and leaves the book open` |
| 009-AC30 | T3 | integration test `[009-AC30] gives no recording and no voice of a closed book on a direct request and says why` |
| 009-AC31 | T5 | integration test `[009-AC31] stops and explains when access has ended`; e2e test `[009-AC31] stops and explains when access has ended` |
| 009-AC32 | T9 | integration test `[009-AC32] spends no daily limit on listening` |
| 009-AC33 | T4 | e2e test `[009-AC33] asks a guest to sign in` |
| 009-AC40 | T9 | integration test `[009-AC40] marks the book as read to the end after the last chapter` |
| 009-AC41 | T9 | integration test `[009-AC41] counts sound and an open page as one time and does not need actions` |
| 009-AC42 | T9 | e2e test `[009-AC42] offers the test of a finished chapter or says when tests return` |
| 009-AC43 | T5 | unit test `[009-AC43] pauses after two hours without action` |
| 009-AC90 | T8 | integration test `[009-AC90] shows no Listen without a recording and a voice` |
| 009-AC91 | T10 | e2e test `[009-AC91] shows all buttons in three languages` |
| 009-AC92 | T10 | e2e test `[009-AC92] has no sideways scroll at 360 px and on a computer` |
| 009-AC93 | T10 | integration test `[009-AC93] refuses audiobook changes to everyone except the owner` |

## Risks
- It is possible that no Tajik voice is good enough or allowed: ElevenLabs forbids products for people under 18 without its written approval, and Meta's open Tajik model is not for commercial use (checked 30.12.2026, ADR-0010). Then the part ships with recordings and Russian and English voices, and Tajik stays off (AC22).
- Sound with the screen off depends on the phone; it can be proven only by hand on a real iPhone and Android.
- Voicing costs money per letter. T1 counts the price of one textbook before the owner chooses.
- iPhone starts sound only after a touch; the first Play is always the person's press.

## Log
- 2026-12-30 — created.
