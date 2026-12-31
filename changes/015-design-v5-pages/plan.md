---
status: approved
change: "015"
spec: changes/015-design-v5-pages/spec.md
created: 2026-12-31
---

# 015 — Plan

## Approach
The pages of part 001 keep their data, routes and rules; only what the person sees changes. Sizes, colours and pictures come from `changes/001-login-catalog/design-v5/project` (`kit.css` and the screens). Icons, the ornament and the avatar become small shared pieces, so each page uses the same ones. After each task the page is photographed next to its design screen at 1440 px and 360 px and corrected until only the parts listed under "Must NOT" differ.

## Decisions
- D1 — The branch starts from `work/2026-12-31-014-main-page`, because it uses the covers, the ornament and the amber button made there.
- D2 — The dark colour of a book page is computed on the server from its cover with `sharp` (already installed) and kept in memory; it is darkened until white text has a contrast of at least 4.5:1. Reason: the design gives every book its own colour, and an uploaded book has none.
- D3 — A chapter stays an editable row that looks like the row in the design; its pencil puts the cursor into the title. Reason: the same look, and no extra press before typing.
- D4 — "Бобҳо дурустанд" becomes a tick, as in the design. Ticking saves and confirms the chapters; changing a chapter takes the tick away. The rule of part 001 does not change.
- D5 — Birth date requests are drawn by one component, on the owner's page of admins and on `/admin/requests`.
- D6 — Only the menu items that work are shown. No new package, no change in the database, no new ADR.

## Contracts
- `coverColour(bookId: number): Promise<string>` — a dark `#rrggbb` for the top of the book page.
- `<Icon name size?>`, `<Avatar name look?>`, `<Ornament colour>`, `<PasswordField>`; `NavItem` gets `icon`, `ShellUser` gets `age`; `Shell` gets an optional `colour` for the bar on a phone.

## Files
- Create: `src/ui/icon.tsx`, `src/ui/avatar.tsx`, `src/ui/ornament.tsx`, `src/ui/password-field.tsx`, `src/ui/auth-frame.tsx`, `src/ui/owner.module.css`, `src/server/catalog/cover-colour.ts`, `src/server/catalog/cover-colour.test.ts`, `public/covers/alifbo.webp`, `public/covers/music.webp`, `e2e/015-design.spec.ts`.
- Modify: `src/app/(auth)`, `src/app/books/[id]`, `src/app/profile`, `src/app/owner`, `src/app/admin`, `src/ui`, `src/i18n/messages`; the tests of part 001 where a control changed its kind (link, button, tick), not what they check.

## Tasks
- [ ] T1 — Sign-in, registration and recovery with covers, their own titles, the ornament and the eye in the password field · AC: 015-AC1, 015-AC2 · files: src/app/(auth), src/ui/auth-frame.tsx, src/ui/password-field.tsx, src/ui/ornament.tsx, src/ui/icon.tsx, src/ui/field.module.css, public/covers, src/i18n/messages, e2e/015-design.spec.ts
- [ ] T2 — The menu with icons, the avatar, the age and the sign-out icon, and the bar on a phone · AC: 015-AC3 · files: src/ui/shell.tsx, src/ui/shell.module.css, src/ui/app-shell.tsx, src/ui/avatar.tsx, src/ui/icon.tsx, src/i18n/messages, e2e/015-design.spec.ts
- [ ] T3 — The catalogue and the book page with the colour of its cover · AC: 015-AC4, 015-AC5 · files: src/ui/catalog-filters.tsx, src/ui/catalogue.module.css, src/ui/book-card.tsx, src/ui/version-list.tsx, src/app/books/[id], src/server/catalog/cover-colour.ts, src/server/catalog/cover-colour.test.ts, e2e/015-design.spec.ts
- [ ] T4 — The profile with the ornament, the sign-out button and the date form · AC: 015-AC6 · files: src/app/profile, src/ui/ornament.tsx, src/i18n/messages, e2e/015-design.spec.ts
- [ ] T5 — The owner's list, the new book, the book page and the categories · AC: 015-AC7 · files: src/app/owner, src/ui/book-form.tsx, src/ui/file-upload.tsx, src/ui/chapter-editor.tsx, src/ui/publish-panel.tsx, src/ui/new-version.tsx, src/ui/owner.module.css, src/i18n/messages, e2e/001-owner.spec.ts, e2e/015-design.spec.ts
- [ ] T6 — The admins and the birth date requests · AC: 015-AC8 · files: src/app/owner/admins, src/app/admin, src/i18n/messages, e2e/001-profile.spec.ts, e2e/015-design.spec.ts
- [ ] T7 — The empty, closed, not-found and failure states, then a walk through every page in three languages at 360 px and on a computer next to the design · AC: 015-AC9, 015-AC10 · files: src/ui/states.tsx, src/ui/no-access.tsx, src/app/not-found.tsx, src/app/books/[id]/not-found.tsx, e2e/015-design.spec.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 015-AC1 | T1 | e2e test `[015-AC1] shows covers and its own title on sign-in, registration and recovery` and screenshots next to the design |
| 015-AC2 | T1 | e2e test `[015-AC2] shows and hides the typed password` |
| 015-AC3 | T2 | e2e test `[015-AC3] shows icons, the open section, the person and the sign-out in the menu` and screenshots |
| 015-AC4 | T3 | e2e test `[015-AC4] puts four books in a row on a computer and two on a phone` and screenshots |
| 015-AC5 | T3 | unit test `[015-AC5] makes a dark colour from a cover that white text can be read on`, e2e test `[015-AC5] shows the book in the colour of its cover and leads back to the catalogue` and screenshots |
| 015-AC6 | T4 | e2e test `[015-AC6] shows the person, their data and the sign-out button` and screenshots |
| 015-AC7 | T5 | e2e test `[015-AC7] lets the owner confirm the chapters with a tick and publish from the top of the page` and screenshots |
| 015-AC8 | T6 | e2e test `[015-AC8] shows the admins and the birth date requests on one page` and screenshots |
| 015-AC9 | T7 | e2e test `[015-AC9] speaks three languages and has no sideways scroll on any page` |
| 015-AC10 | T7 | e2e test `[015-AC10] keeps the look on empty, closed, missing and failed pages` and screenshots |

## Risks
- The catalogue looks like the design only when books with drawn covers are uploaded. Until then it shows the empty state.
- A white first page of a PDF gives no colour. Then the green of the design is used.
- Tests of part 001 press controls that change their kind. They change in the same commit, and what they check stays.

## Log
- 2026-12-31 — created.
- 2026-12-31 — approved by the owner («Утверждаю»).
