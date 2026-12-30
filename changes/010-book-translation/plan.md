---
status: approved
change: "010"
spec: changes/010-book-translation/spec.md
created: 2026-12-30
---

# 010 — Plan

## Approach
Translation uses the text blocks of 003: AI gets one page as numbered blocks and returns the same numbers in another language, so original and translation stay side by side. A ready page is stored and serves everyone who may open the book. A selected word goes the same way, with its sentence as context.

## Decisions
- D1 — A translated page is stored by the hash of its text and the language. Reason: a new version pays only for changed pages (AC8), and access is checked before reading the store.
- D2 — One job per page and language; a second reader waits for the same job. Reason: AC7 and no double cost.
- D3 — The answer must have every block number exactly once, otherwise it is asked again once and then reported as a failure. Pictures are not translated.
- D4 — A word is stored by word, sentence hash and language pair. Reason: the same word has different meanings in different sentences.
- D5 — Translation is free for the reader (AC10, AC22), so the server allows one waiting page job per person. Reason: a script cannot order a whole book at once.
- D6 — Selection works in the text view and over the page picture: invisible text lies on the picture at the places from the page data. Reason: AC20 must work without changing the font. Part 012 uses the same selection.

## Contracts
- Tables: `page_translations` (text_hash, lang, blocks, status), `word_translations` (word, sentence_hash, from_lang, to_lang, text), `reader_settings` gets `translate_lang`, `translate_on` per book in `book_translate_settings`.
- Routes: `GET /api/books/[id]/pages/[n]/translation?lang=`, `POST /api/books/[id]/word`, `PUT /api/books/[id]/translate-setting`.
- `Ai` port adds `translatePage(blocks, from, to)`, `translateWord(word, sentence, from, to)`.
- `useSelection()` in the reader returns `{ text, words, page }`.

## Files
- Create: `src/db/schema/translation.ts`, `src/server/translation/`, `src/ui/reader/translation-view.tsx`, `src/ui/reader/selection.ts`, `src/ui/reader/selection-menu.tsx`, `src/ui/reader/text-layer.tsx`.
- Modify: `src/ui/reader/reader.tsx`, `src/ui/chat/chat.tsx` (question filled in).

## Tasks
- [ ] T1 — Add the stored page translation with its job and block check · AC: 010-AC7, 010-AC8, 010-AC9, 010-AC10 · files: src/db/schema/translation.ts, src/server/translation/pages.ts, src/server/ai/translate.ts, src/worker/jobs/translate-page.ts, src/server/translation/pages.test.ts
- [ ] T2 — Add the translation route with access and sign-in checks · AC: 010-AC93, 010-AC94 · files: src/app/api/books/[id]/pages/[n]/translation/route.ts, src/server/translation/access.test.ts
- [ ] T3 — Build the translation view of the reader · AC: 010-AC1, 010-AC2, 010-AC3, 010-AC4, 010-AC5, 010-AC6 · files: src/ui/reader/translation-view.tsx, src/ui/reader/reader.tsx, src/app/api/books/[id]/translate-setting/route.ts, e2e/010-translation.spec.ts
- [ ] T4 — Add selection over the page and the word translation · AC: 010-AC20, 010-AC21, 010-AC22, 010-AC25, 010-AC26 · files: src/ui/reader/text-layer.tsx, src/ui/reader/selection.ts, src/ui/reader/selection-menu.tsx, src/server/translation/words.ts, src/app/api/books/[id]/word/route.ts, src/server/translation/words.test.ts, src/ui/reader/selection.test.ts, e2e/010-word.spec.ts
- [ ] T5 — Join the word with the chat · AC: 010-AC23, 010-AC24 · files: src/ui/reader/selection-menu.tsx, src/ui/chat/chat.tsx, e2e/010-word.spec.ts
- [ ] T6 — Walk every screen, language and failure of this part · AC: 010-AC90, 010-AC91, 010-AC92 · files: e2e/010-walk.spec.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 010-AC1 | T3 | e2e test `[010-AC1] shows the page and its translation side by side on a computer and one under another on a phone` |
| 010-AC2 | T3 | e2e test `[010-AC2] offers Tajik, Russian and English without the book's own language` |
| 010-AC3 | T3 | e2e test `[010-AC3] shows the translation of the same page after turning` |
| 010-AC4 | T3 | integration test `[010-AC4] turns the chosen language on again at the next reading`; e2e test `[010-AC4] turns the chosen language on again at the next reading` |
| 010-AC5 | T3 | e2e test `[010-AC5] shows that AI made the translation` |
| 010-AC6 | T3 | e2e test `[010-AC6] keeps the original readable while the translation is being prepared` |
| 010-AC7 | T1 | integration test `[010-AC7] shows a stored translation to another reader without a new request` |
| 010-AC8 | T1 | integration test `[010-AC8] translates a new version by its new text` |
| 010-AC9 | T1 | integration test `[010-AC9] says that a page without text cannot be translated` |
| 010-AC10 | T1 | integration test `[010-AC10] spends no daily limit on translation` |
| 010-AC20 | T4 | e2e test `[010-AC20] translates one to five selected words into the language of the site` |
| 010-AC21 | T4 | integration test `[010-AC21] translates into the two other languages when the book is in the site's language` |
| 010-AC22 | T4 | integration test `[010-AC22] spends no daily limit on a word` |
| 010-AC23 | T5 | e2e test `[010-AC23] opens the chat with the word and page filled in and sends nothing itself` |
| 010-AC24 | T5 | e2e test `[010-AC24] says that no questions are left and still translates the word` |
| 010-AC25 | T4 | e2e test `[010-AC25] offers the page translation for more than five words and keeps other actions` |
| 010-AC26 | T4 | e2e test `[010-AC26] explains why words cannot be selected on a page without text` |
| 010-AC90 | T6 | e2e test `[010-AC90] reports a failure, retries and keeps the original open` |
| 010-AC91 | T6 | e2e test `[010-AC91] shows all buttons in three languages` |
| 010-AC92 | T6 | e2e test `[010-AC92] has no sideways scroll at 360 px and on a computer` |
| 010-AC93 | T2 | integration test `[010-AC93] refuses the translation of a closed book on a direct request and says why` |
| 010-AC94 | T2 | integration test `[010-AC94] gives a guest no translation and offers to sign in`; e2e test `[010-AC94] gives a guest no translation and offers to sign in` |

## Risks
- The quality of Tajik translation is unknown until tried; the implementer translates 5 pages of a real book, and the owner reads them before the rest of the part is built.
- Selecting words over a picture on a phone is delicate; if it fails on a real iPhone, the menu opens in the text view.
- A long page can take many seconds the first time; the original stays on the screen.

## Log
- 2026-12-30 — created.
