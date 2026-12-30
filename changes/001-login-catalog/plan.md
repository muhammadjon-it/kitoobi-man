---
status: approved
change: "001"
spec: changes/001-login-catalog/spec.md
created: 2026-12-30
---

# 001 — Plan

## Approach
This part also builds the base for the other twelve: the application, the database, the look, three languages, outside services with local stand-ins, and the function that decides who may open a book. The base is built only as far as part 001 needs it; every task ends with something that can be tested. Rules live in services, thin JSON routes call them, screens follow design v5 (`changes/001-login-catalog/design-v5`). Uploaded PDFs are checked while they stream to disk; the worker prepares text and asks AI for chapters, so the owner never waits for a frozen page.

## Decisions
- D1 — Stack, database, sessions, access, files, API, services, AI, jobs and look follow ADR-0001 … ADR-0009 and ADR-0012 (proposed with this plan).
- D2 — A phone is stored in the international form (`libphonenumber-js`, default country TJ), an e-mail in lower case. Reason: one person, one account, however the number was typed.
- D3 — The pause after 5 mistakes is kept by identifier, not by account, and a wrong identifier still checks a dummy hash. Reason: neither the text nor the waiting time shows whether an account exists.
- D4 — Recovery first probes the SMS or mail service for every request, existing account or not; after a failed send the service counts as down for one minute for everyone. Reason: AC64 demands equal answers also when the service fails.
- D5 — A database rule forbids a second owner. The owner is created by `npm run owner:create`, which asks for the password in the terminal. Reason: no password in files or chat.
- D6 — Two books are the same when the folded title, year, language and, for a textbook, grade are equal; a unique index guards it. Reason: two uploads at the same moment cannot create a double.
- D7 — Search text is folded by our own function (lower case, ғӣқӯҳҷ to гикухч, spaces squeezed) and kept in a column with a trigram index. The same function folds the question.
- D8 — Chapters form a set that is a draft or confirmed; readers see the last confirmed set. Reason: one mechanism covers first upload, later edits and new versions.
- D9 — The size limit of a PDF is 100 MB, a setting (`MAX_PDF_MB`); the largest book the owner gave is about 20 MB.
- D10 — Chapter finding sends AI the text of the pages, already converted from the old Tajik encoding, in one request; the answer is accepted only when pages exist and grow.
- D11 — Fixture PDFs for tests are generated and tiny, one of them in the old encoding. The owner's textbooks are never put into git.
- D12 — TypeScript 6.0.3 and ESLint 9.39.5 are pinned, not the newest 7 and 10. Reason: `eslint-config-next` 16.5.3 accepts TypeScript below 6.1 only, and the React and accessibility rules it brings accept ESLint up to 9 (npm data, 30.12.2026). Component tests use `jsdom` and Testing Library.

## Contracts
- Tables: `users` (role `reader`, `admin`, `owner`; phone, email, password_hash, birth_date, lang), `sessions` (token_hash, expires_at), `login_attempts` (identifier_hash, fails, locked_until), `recovery_requests` (identifier_hash, kind, secret_hash, expires_at, used_at, tries, day), `birth_change_requests` (old_date, new_date, reason, status `pending`, `approved`, `rejected`, `applied`, answer), `categories`, `subjects` (name_tg, name_ru, name_en), `books` (title, author, year, category_id, lang `tg`, `ru`, `en`, `other`; age 6, 12, 16, 18; is_textbook, grade, subject_id, status `draft`, `published`, `hidden`; has_permission, current_version_id, search_text, dedupe_key), `book_versions` (n, file_key, cover_key, pages, note, confirmed_at), `chapter_sets` (version_id, status `draft`, `confirmed`), `chapters` (set_id, n, title, start_page).
- API answer: `{ ok: true, data }` or `{ ok: false, error: { code, fields? } }`; codes `validation`, `auth_required`, `forbidden`, `not_found`, `locked`, `limit`, `service_down`, `conflict`.
- Routes: `POST /api/auth/register`, `login`, `logout`, `recover`, `recover/confirm`; `GET, PATCH /api/me`; `POST /api/me/birth-date`, `POST /api/me/birth-date/apply`; `GET /api/books`, `GET /api/books/[id]`, `GET /api/books/[id]/cover`; under `/api/owner`: `books`, `books/[id]`, `books/[id]/versions`, `books/[id]/chapters`, `books/[id]/publish`, `books/[id]/hide`, `categories`, `subjects`, `admins`; under `/api/admin`: `birth-requests`.
- `decideBookAccess(viewer, book, facts): { open: true } | { open: false, reasons: AccessReason[] }`, reasons in this part: `not_found`, `guest`, `age`.
- `clock.now()`, `dushanbeDay(date)`, `ageOn(birthDate, day)`; `foldText(text)`; `normalizeTajik(text): { text, wasLegacy }`.
- Ports: `SmsSender`, `Mailer` (`probe()`, `send()`), `Ai.findChapters(pages)`, `FileStore` (`put`, `openRead`, `delete`), `JobQueue`.
- Jobs: `book.findChapters { versionId }`.

## Files
- Create: `package.json` scripts, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `scripts/`, `docs/env.md`, `src/app`, `src/db`, `src/server`, `src/ui`, `src/i18n`, `src/worker`, `e2e/`.
- Modify: `.gitignore` (adds `.data/`, `.next/`, `test-results/`, `playwright-report/`).
- Not touched: `workflow.config.json`. After T1 the owner is asked to let `commands` be filled with: test `npm test`, typecheck `npm run typecheck`, lint `npm run lint`, build `npm run build`.

## Tasks
- [x] T1 — Create the application: scripts, TypeScript, lint, vitest, Playwright (Chromium and WebKit, 360 px and desktop), root layout with Inter and Noto Serif and the design tokens · AC: 001-AC53 · files: package.json, next.config.ts, tsconfig.json, eslint.config.mjs, vitest.config.ts, playwright.config.ts, .gitignore, src/app/layout.tsx, src/ui/tokens.css, e2e/helpers/walk.ts
- [x] T2 — Add the project's own database cluster, Drizzle, migrations, one test database per worker, and the clock with Dushanbe day and age · AC: 001-AC23 · files: scripts/db.mjs, drizzle.config.ts, src/db/client.ts, src/db/migrate.ts, src/server/clock.ts, src/server/clock.test.ts, src/test/db.ts, docs/env.md
- [x] T3 — Add three languages: account, cookie, browser, Tajik; a language switch; a test that all keys exist in all languages · AC: 001-AC54, 001-AC52 · files: src/i18n/request.ts, src/i18n/choose-language.ts, src/i18n/choose-language.test.ts, src/i18n/messages/, src/ui/language-switch.tsx
- [x] T4 — Build the shared interface parts from design v5: shell with sidebar and phone menu, button, field, dialog, empty state, error state with retry, and a form helper that keeps input when a request fails · AC: 001-AC15 · files: src/ui/shell.tsx, src/ui/button.tsx, src/ui/field.tsx, src/ui/dialog.tsx, src/ui/states.tsx, src/ui/use-api-form.ts, src/ui/use-api-form.test.tsx, src/app/error.tsx, src/app/not-found.tsx
- [x] T5 — Add identifiers and field rules: phone, e-mail, birth date, password · AC: 001-AC4, 001-AC2 · files: src/server/accounts/identifiers.ts, src/server/accounts/rules.ts, src/server/accounts/rules.test.ts
- [x] T6 — Add the users table and registration with its screen; under 18 the reader is told about closed older books and the coming parent link · AC: 001-AC1, 001-AC3, 001-AC25, 001-AC2 · files: src/db/schema/accounts.ts, src/server/accounts/register.ts, src/app/api/auth/register/route.ts, src/app/(auth)/register/page.tsx, src/server/accounts/register.test.ts, e2e/001-auth.spec.ts
- [x] T7 — Add sessions, sign-in, sign-out and return to the page the person came from (only addresses of our own site) · AC: 001-AC5, 001-AC6, 001-AC7 · files: src/server/accounts/sessions.ts, src/server/accounts/login.ts, src/server/http.ts, src/app/api/auth/login/route.ts, src/app/api/auth/logout/route.ts, src/app/(auth)/login/page.tsx, src/server/accounts/login.test.ts, e2e/001-auth.spec.ts
- [x] T8 — Add the 15-minute pause after 5 wrong passwords, equal for unknown identifiers · AC: 001-AC8 · files: src/db/schema/accounts.ts, src/server/accounts/lockout.ts, src/server/accounts/lockout.test.ts
- [x] T9 — Add the SMS and mail ports, their local outbox with the page /dev/outbox, the start-up check that forbids stand-ins in production · AC: 001-AC66 · files: src/server/ports/sms.ts, src/server/ports/mail.ts, src/server/ports/env.ts, src/server/ports/outbox.ts, src/app/dev/outbox/page.tsx, src/server/ports/ports.test.ts
- [x] T10 — Add password recovery by SMS code and by e-mail link, with its screens · AC: 001-AC60, 001-AC61, 001-AC62, 001-AC63, 001-AC64, 001-AC65, 001-AC8 · files: src/server/accounts/recovery.ts, src/app/api/auth/recover/route.ts, src/app/api/auth/recover/confirm/route.ts, src/app/(auth)/recover/page.tsx, src/server/accounts/recovery.test.ts, e2e/001-auth.spec.ts
- [x] T11 — Add role checks for every owner and admin route and page, the refusal screen, and the command that creates the owner · AC: 001-AC50 · files: src/server/access/roles.ts, src/ui/no-access.tsx, src/app/owner/layout.tsx, src/app/admin/layout.tsx, scripts/create-owner.ts, src/server/access/roles.test.ts
- [x] T12 — Let the owner appoint and remove admins · AC: 001-AC74 · files: src/server/accounts/admins.ts, src/app/api/owner/admins/route.ts, src/app/owner/admins/page.tsx, src/server/accounts/admins.test.ts
- [x] T13 — Add categories and subjects in three languages with first values from the design · AC: 001-AC42, 001-AC43 · files: src/db/schema/catalog.ts, src/server/catalog/dictionaries.ts, src/app/api/owner/categories/route.ts, src/app/api/owner/subjects/route.ts, src/app/owner/dictionaries/page.tsx, src/server/catalog/dictionaries.test.ts
- [x] T14 — Add the file store and the PDF intake: stream to a temporary file, check size, type, completeness and that pages open, make the cover from page one, clean up after failure · AC: 001-AC33 · files: src/server/files/file-store.ts, src/server/pdf/reader.ts, src/server/pdf/intake.ts, src/server/pdf/intake.test.ts, src/test/make-pdf.ts
- [x] T15 — Add the book model, the upload form and the double check · AC: 001-AC30, 001-AC31, 001-AC32, 001-AC33 · files: src/db/schema/catalog.ts, src/server/catalog/books.ts, src/app/api/owner/books/route.ts, src/app/owner/books/new/page.tsx, src/ui/book-form.tsx, src/server/catalog/books.test.ts, e2e/001-owner.spec.ts
- [x] T16 — Read the page text and convert the old Tajik encoding to Unicode · AC: 001-AC11, 001-AC34 · files: src/server/pdf/text.ts, src/server/text/normalize-tajik.ts, src/server/text/normalize-tajik.test.ts, src/server/text/fold.ts, src/server/text/fold.test.ts
- [x] T17 — Add the job queue, the worker, the AI port and chapter finding with its checks · AC: 001-AC34, 001-AC35 · files: src/worker/index.ts, src/server/jobs.ts, src/server/ports/ai.ts, src/server/ai/claude.ts, src/server/ai/find-chapters.ts, src/server/ai/find-chapters.test.ts
- [x] T18 — Add the chapter editor with draft and confirmed sets · AC: 001-AC36 · files: src/server/catalog/chapters.ts, src/app/api/owner/books/[id]/chapters/route.ts, src/ui/chapter-editor.tsx, src/server/catalog/chapters.test.ts
- [ ] T19 — Add publish, hide and publish again · AC: 001-AC37, 001-AC38, 001-AC39 · files: src/server/catalog/publish.ts, src/app/api/owner/books/[id]/publish/route.ts, src/app/api/owner/books/[id]/hide/route.ts, src/app/owner/books/[id]/page.tsx, src/server/catalog/publish.test.ts
- [ ] T20 — Add new versions with a note and history · AC: 001-AC40, 001-AC41 · files: src/server/catalog/versions.ts, src/app/api/owner/books/[id]/versions/route.ts, src/ui/version-list.tsx, src/server/catalog/versions.test.ts
- [ ] T21 — Add the access decision and the book page with cover, chapters, history and the reason why a book is closed · AC: 001-AC20, 001-AC21, 001-AC22, 001-AC24, 001-AC51, 001-AC23 · files: src/server/access/book-access.ts, src/server/access/book-access.test.ts, src/app/api/books/[id]/route.ts, src/app/api/books/[id]/cover/route.ts, src/app/books/[id]/page.tsx, e2e/001-catalog.spec.ts
- [ ] T22 — Add the catalogue: list in Tajik alphabet order, search, filters, empty states · AC: 001-AC10, 001-AC11, 001-AC12, 001-AC13, 001-AC14 · files: src/server/catalog/search.ts, src/app/api/books/route.ts, src/app/page.tsx, src/ui/book-card.tsx, src/ui/catalog-filters.tsx, src/server/catalog/search.test.ts, e2e/001-catalog.spec.ts
- [ ] T23 — Let the owner change book data and recount who may open it · AC: 001-AC44, 001-AC32 · files: src/app/api/owner/books/[id]/route.ts, src/app/owner/books/[id]/edit/page.tsx, src/server/catalog/books.test.ts
- [ ] T24 — Add the profile with the birth-date request, and the page where an admin or the owner answers it · AC: 001-AC70, 001-AC71, 001-AC72, 001-AC73, 001-AC75 · files: src/server/accounts/birth-date.ts, src/app/api/me/birth-date/route.ts, src/app/api/me/birth-date/apply/route.ts, src/app/api/admin/birth-requests/route.ts, src/app/profile/page.tsx, src/app/admin/requests/page.tsx, src/server/accounts/birth-date.test.ts
- [ ] T25 — Walk every screen of this part: 360 px and desktop, Chromium and WebKit, three languages, network failure; prove Must NOT (no file, no password in logs, no personal data in answers) · AC: 001-AC53, 001-AC52, 001-AC15 · files: e2e/001-walk.spec.ts, src/server/must-not.001.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 001-AC1 | T6 | integration test `[001-AC1] creates a reader account and signs the person in`; e2e test `[001-AC1] creates a reader account and signs the person in` |
| 001-AC2 | T5, T6 | unit test `[001-AC2] names the wrong field for phone, e-mail, future date and short password` |
| 001-AC3 | T6 | integration test `[001-AC3] refuses a taken phone or e-mail and offers sign-in or recovery` |
| 001-AC4 | T5 | unit test `[001-AC4] treats all spellings of one Tajik number as the same number` |
| 001-AC5 | T7 | integration test `[001-AC5] signs in with phone or e-mail and returns to the previous page`; e2e test `[001-AC5] signs in with phone or e-mail and returns to the previous page` |
| 001-AC6 | T7 | integration test `[001-AC6] answers a wrong phone, e-mail and password with the same message` |
| 001-AC7 | T7 | integration test `[001-AC7] remembers the person after the browser is closed and forgets after sign-out`; e2e test `[001-AC7] remembers the person after the browser is closed and forgets after sign-out` |
| 001-AC8 | T8, T10 | integration test `[001-AC8] pauses sign-in after 5 mistakes, also for an unknown phone, and shows the time` |
| 001-AC60 | T10 | integration test `[001-AC60] sends a code that works once and for 10 minutes` |
| 001-AC61 | T10 | integration test `[001-AC61] sends a link that works once and for 1 hour` |
| 001-AC62 | T10 | integration test `[001-AC62] accepts only the new password and ends the other sessions`; e2e test `[001-AC62] accepts only the new password and ends the other sessions` |
| 001-AC63 | T10 | integration test `[001-AC63] keeps the password when the code or link is wrong, late or used, and kills a code after 5 tries` |
| 001-AC64 | T10 | integration test `[001-AC64] answers an unknown account exactly like a known one and sends nothing` |
| 001-AC65 | T10 | integration test `[001-AC65] stops after 5 codes for one number in a Dushanbe day` |
| 001-AC66 | T9 | integration test `[001-AC66] reports a failed service to everyone, lets the person retry and does not count the try` |
| 001-AC70 | T24 | integration test `[001-AC70] does not change the birth date without permission` |
| 001-AC71 | T24 | integration test `[001-AC71] shows one request with both dates and the reason and refuses a second` |
| 001-AC72 | T24 | integration test `[001-AC72] lets the reader apply the allowed date once and reopens books by it`; e2e test `[001-AC72] lets the reader apply the allowed date once and reopens books by it` |
| 001-AC73 | T24 | integration test `[001-AC73] keeps the old date and shows the reason of the refusal` |
| 001-AC74 | T12 | integration test `[001-AC74] gives and takes the admin role at once and reports an unknown person`; e2e test `[001-AC74] gives and takes the admin role at once and reports an unknown person` |
| 001-AC75 | T24 | e2e test `[001-AC75] tells the admin that there are no new requests` |
| 001-AC10 | T22 | integration test `[001-AC10] lists published books by the alphabet with all their data`; e2e test `[001-AC10] lists published books by the alphabet with all their data` |
| 001-AC11 | T16, T22 | integration test `[001-AC11] finds Tajik letters by their plain pairs and ignores case` |
| 001-AC12 | T22 | integration test `[001-AC12] combines search and all filters and matches the age exactly` |
| 001-AC13 | T22 | e2e test `[001-AC13] says that nothing was found and resets the search` |
| 001-AC14 | T22 | e2e test `[001-AC14] tells readers that books come soon and offers the owner the first upload` |
| 001-AC15 | T4, T25 | unit test `[001-AC15] keeps the typed values except the password and offers retry after a failed request`; e2e test `[001-AC15] shows a clear failure with retry on every page and form` |
| 001-AC20 | T21 | e2e test `[001-AC20] shows the data, the chapters and the history with the first version` |
| 001-AC21 | T21 | e2e test `[001-AC21] offers a guest to sign in instead of reading` |
| 001-AC22 | T21 | unit test `[001-AC22] locks a book older than the reader and names its age`; e2e test `[001-AC22] locks a book older than the reader and names its age` |
| 001-AC23 | T2, T21 | unit test `[001-AC23] counts the age by the Dushanbe date, also on 29 February` |
| 001-AC24 | T21 | e2e test `[001-AC24] says that reading comes soon on an open book` |
| 001-AC25 | T6 | e2e test `[001-AC25] tells a reader under 18 about closed books and the parent link` |
| 001-AC30 | T15 | integration test `[001-AC30] saves an uploaded PDF as a draft with a cover from its first page`; e2e test `[001-AC30] saves an uploaded PDF as a draft with a cover from its first page` |
| 001-AC31 | T15 | integration test `[001-AC31] refuses a book without an age or another required field and shows which` |
| 001-AC32 | T15, T23 | integration test `[001-AC32] refuses the same title, year, language and grade on upload and on edit` |
| 001-AC33 | T14, T15 | integration test `[001-AC33] names the reason for a wrong, broken, too large or cut-off file and leaves nothing behind` |
| 001-AC34 | T16, T17 | integration test `[001-AC34] proposes chapters with a title and a first page after an upload` |
| 001-AC35 | T17 | integration test `[001-AC35] says that AI found nothing, offers a retry and lets the owner type the chapters`; e2e test `[001-AC35] says that AI found nothing, offers a retry and lets the owner type the chapters` |
| 001-AC36 | T18 | integration test `[001-AC36] saves edits, refuses a page outside the book and shows readers the list only after confirmation`; e2e test `[001-AC36] saves edits, refuses a page outside the book and shows readers the list only after confirmation` |
| 001-AC37 | T19 | integration test `[001-AC37] publishes a book with confirmed chapters and permission`; e2e test `[001-AC37] publishes a book with confirmed chapters and permission` |
| 001-AC38 | T19 | integration test `[001-AC38] refuses without chapters or permission and says what is missing` |
| 001-AC39 | T19 | integration test `[001-AC39] removes a hidden book from the catalogue and lets the owner publish it again` |
| 001-AC40 | T20 | integration test `[001-AC40] shows the old version until the chapters of the new one are confirmed` |
| 001-AC41 | T20 | integration test `[001-AC41] refuses a new version without a note` |
| 001-AC42 | T13 | integration test `[001-AC42] shows a new or renamed category or subject in the book form and the filters`; e2e test `[001-AC42] shows a new or renamed category or subject in the book form and the filters` |
| 001-AC43 | T13 | integration test `[001-AC43] refuses a missing language or a name that exists` |
| 001-AC44 | T23 | integration test `[001-AC44] shows changed data at once and applies the new age to readers` |
| 001-AC50 | T11 | integration test `[001-AC50] refuses guests, readers and admins on the server and says who the page is for`; e2e test `[001-AC50] refuses guests, readers and admins on the server and says who the page is for` |
| 001-AC51 | T21 | integration test `[001-AC51] answers a draft, a hidden and a missing book in the same way` |
| 001-AC52 | T3, T25 | unit test `[001-AC52] has every message in Tajik, Russian and English`; e2e test `[001-AC52] shows the whole interface in the chosen language and remembers it` |
| 001-AC54 | T3 | unit test `[001-AC54] picks the browser language and falls back to Tajik` |
| 001-AC53 | T1, T25 | e2e test `[001-AC53] has no sideways scroll on any screen at 360 px and on a computer` |

## Risks
- The SMS company is not chosen; its adapter is written when the owner brings the access. Until then codes are read on `/dev/outbox`.
- If a send fails after a successful probe, the first person with an account sees the failure and a stranger does not know why; from then on all get the same answer for a minute. Accepted.
- AI chapters need the owner's Claude access. Without it the site says so and the owner types chapters (AC35), so work does not stop.
- The Playwright WebKit browser must be downloaded for the Safari check; the implementer names the size and asks first. WebKit on Windows is close to Safari but is not an iPhone; before launch one real iPhone check is needed.
- The chosen versions declare that they fit together, but they have not been built together yet: the trial install on this computer was too slow and was stopped. T1 builds an empty page first, and T14 begins with a 60 MB test upload.
- The computer has 8 GB of memory: the worker prepares one book at a time.
- The Tajik interface texts need a Tajik reader's eye; the owner checks the Tajik texts at verify.

## Log
- 2026-12-30 — created.
