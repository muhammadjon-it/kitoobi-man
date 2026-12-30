---
status: approved
change: "006"
spec: changes/006-buy-book/spec.md
created: 2026-12-30
---

# 006 — Plan

## Approach
Access to a paid book is one row per person and book with an end date; receipts and points only add or remove days of it, and every change is written down. The receipt is read by AI, but only the owner's press opens the book. Points to spend are counted, not copied: everything earned in the rating minus everything spent. The access function of 001 gets one new reason, `payment`, and all parts obey it at once.

## Decisions
- D1 — Prices and sums are whole dirams. Reason: no rounding mistakes.
- D2 — `entitlements` holds `expires_at`; `entitlement_changes` holds each +30 or −30 days with its source and a unique key. Reason: a double press adds nothing (AC28), a cancelled purchase removes only its own days (AC35).
- D3 — When a book is hidden, active entitlements get `paused_at`; when it is shown again the end moves by the pause. Reason: AC36 without a daily job.
- D4 — Points to spend = sum of completions minus sum of spends. Reason: earlier points and later improvements count by themselves (AC42), and the rating is never touched.
- D5 — "Open for points" sends a key made when the dialog opens; the server locks the person, checks the balance and writes in one transaction (ADR-0011).
- D6 — A receipt keeps the price at the moment of sending. Reason: AC4.
- D7 — A repeated receipt is found by the file's SHA-256 or by equal sum, date, time and operation number. AI marks it, the owner decides.
- D8 — Receipts lie apart from books, go only through a route for the buyer and the owner, and are not cached. The first page of a PDF receipt becomes a picture for the owner and for AI. Limit 10 MB (`MAX_RECEIPT_MB`).
- D9 — Screens for points do not exist in design v5; they are made in the same style and shown to the owner before verify (CR-001).

## Contracts
- Tables: `books` gets `is_paid`, `price_dirams`, `price_points`; `payment_card` (number, holder, confirmed_at), `receipts` (user_id, book_id, price_dirams, file_key, file_hash, status `checking`, `accepted`, `rejected`, `cancelled`, `book_free`; reason, ai_sum, ai_date, ai_time, ai_operation, same_as), `entitlements` (user_id, book_id, expires_at, paused_at, reminded_at), `entitlement_changes` (days, source `receipt`, `points`, `cancel`; key unique), `point_spends` (user_id, book_id, points, key unique).
- Routes: `PATCH /api/owner/books/[id]/price`, `PUT /api/owner/card`, `GET /api/books/[id]/buy`, `POST /api/books/[id]/receipts`, `GET /api/receipts/[id]/file`, `GET /api/owner/receipts`, `POST /api/owner/receipts/[id]/accept`, `reject`, `cancel`, `POST /api/books/[id]/open-for-points`, `GET /api/me/purchases`, `GET /api/me/points`.
- Access reason `payment` with both prices. `hasPaidAccess(userId, bookId, now)`.
- `Ai.readReceipt(image)` returns sum, date, time, operation, each may be empty.
- Notification kinds: `receipt_new`, `receipt_accepted`, `receipt_rejected`, `purchase_cancelled`, `receipt_book_free`, `access_ends_soon`, `card_missing`.
- Job: `access.remind` every hour.

## Files
- Create: `src/db/schema/purchases.ts`, `src/server/purchases/`, `src/app/books/[id]/buy/`, `src/app/purchases/`, `src/app/owner/receipts/`, `src/app/owner/card/`.
- Modify: `src/server/access/book-access.ts`, `src/server/catalog/publish.ts`, `src/ui/book-form.tsx`, `src/ui/book-card.tsx`, `src/app/books/[id]/page.tsx`.

## Tasks
- [ ] T1 — Add paid books with both prices and the owner's card · AC: 006-AC1, 006-AC2, 006-AC3, 006-AC7, 006-AC40 · files: src/db/schema/purchases.ts, src/server/purchases/prices.ts, src/server/purchases/card.ts, src/app/api/owner/books/[id]/price/route.ts, src/app/api/owner/card/route.ts, src/app/owner/card/page.tsx, src/ui/book-form.tsx, src/server/purchases/prices.test.ts
- [ ] T2 — Add paid access: end date, ledger, pause, and the reason payment in the access decision · AC: 006-AC5, 006-AC6, 006-AC31, 006-AC32, 006-AC36, 006-AC94 · files: src/server/purchases/entitlements.ts, src/server/access/book-access.ts, src/server/purchases/entitlements.test.ts
- [ ] T3 — Add the purchase page and the receipt upload · AC: 006-AC10, 006-AC11, 006-AC12, 006-AC13, 006-AC14, 006-AC15, 006-AC18 · files: src/server/purchases/receipts.ts, src/app/api/books/[id]/buy/route.ts, src/app/api/books/[id]/receipts/route.ts, src/app/books/[id]/buy/page.tsx, src/server/purchases/receipts.test.ts, e2e/006-buy.spec.ts
- [ ] T4 — Read receipts by AI and mark differences and repeats · AC: 006-AC21, 006-AC22, 006-AC23 · files: src/server/ai/read-receipt.ts, src/worker/jobs/read-receipt.ts, src/server/purchases/receipt-check.ts, src/server/purchases/receipt-check.test.ts
- [ ] T5 — Add the owner's receipts page with accept, reject and cancel · AC: 006-AC20, 006-AC24, 006-AC25, 006-AC26, 006-AC27, 006-AC28, 006-AC29, 006-AC33, 006-AC35, 006-AC4, 006-AC8 · files: src/server/purchases/decide.ts, src/app/api/owner/receipts/route.ts, src/app/api/owner/receipts/[id]/accept/route.ts, src/app/api/owner/receipts/[id]/reject/route.ts, src/app/api/owner/receipts/[id]/cancel/route.ts, src/app/owner/receipts/page.tsx, src/server/purchases/decide.test.ts, e2e/006-receipts.spec.ts
- [ ] T6 — Add points to spend and opening a book for points · AC: 006-AC41, 006-AC42, 006-AC43, 006-AC44, 006-AC45, 006-AC46, 006-AC48 · files: src/server/purchases/points.ts, src/app/api/me/points/route.ts, src/app/api/books/[id]/open-for-points/route.ts, src/ui/open-for-points.tsx, src/server/purchases/points.test.ts, e2e/006-points.spec.ts
- [ ] T7 — Add My purchases and the reminder three days before the end · AC: 006-AC16, 006-AC17, 006-AC30, 006-AC47 · files: src/server/purchases/my-purchases.ts, src/app/api/me/purchases/route.ts, src/app/purchases/page.tsx, src/worker/jobs/remind-access.ts, src/server/purchases/my-purchases.test.ts
- [ ] T8 — Prove that paid access works the same in every part and does not change the daily limit · AC: 006-AC34, 006-AC49 · files: src/server/access/book-endpoints.test.ts, src/server/limits/limits.test.ts
- [ ] T9 — Walk every screen, language and failure of this part; direct requests · AC: 006-AC90, 006-AC91, 006-AC92, 006-AC93, 006-AC95 · files: e2e/006-walk.spec.ts, src/server/purchases/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 006-AC1 | T1 | integration test `[006-AC1] shows the price and 30 days in the catalogue and on the book page`; e2e test `[006-AC1] shows the price and 30 days in the catalogue and on the book page` |
| 006-AC2 | T1 | integration test `[006-AC2] refuses a paid textbook and explains why` |
| 006-AC3 | T1 | integration test `[006-AC3] refuses an empty price, zero and less` |
| 006-AC4 | T5 | integration test `[006-AC4] checks sent receipts by the old price and new ones by the new price` |
| 006-AC5 | T2 | integration test `[006-AC5] closes a book that became paid and keeps places and results` |
| 006-AC6 | T2 | integration test `[006-AC6] opens a book that became free to everyone without other bans` |
| 006-AC7 | T1 | integration test `[006-AC7] shows the card again for confirmation before buyers see it`; e2e test `[006-AC7] shows the card again for confirmation before buyers see it` |
| 006-AC8 | T5 | integration test `[006-AC8] closes a waiting receipt when the book becomes free and tells both` |
| 006-AC10 | T3 | e2e test `[006-AC10] shows the price, the card, the name and the steps` |
| 006-AC11 | T3 | integration test `[006-AC11] shows that the receipt is being checked and tells the owner`; e2e test `[006-AC11] shows that the receipt is being checked and tells the owner` |
| 006-AC12 | T3 | integration test `[006-AC12] names the reason and the size for a wrong, broken or large file` |
| 006-AC13 | T3 | integration test `[006-AC13] refuses a second receipt while the first is being checked` |
| 006-AC14 | T3 | integration test `[006-AC14] lets nobody buy or open for points a book closed by age` |
| 006-AC15 | T3 | e2e test `[006-AC15] says that buying is not possible yet and reminds the owner about the card` |
| 006-AC16 | T7 | integration test `[006-AC16] shows every purchase with its state, days left or reason`; e2e test `[006-AC16] shows every purchase with its state, days left or reason` |
| 006-AC17 | T7 | e2e test `[006-AC17] explains how to buy a book` |
| 006-AC18 | T3 | e2e test `[006-AC18] returns a guest to buying the same book` |
| 006-AC20 | T5 | e2e test `[006-AC20] shows the buyer, the book, the price, the receipt and what AI read` |
| 006-AC21 | T4 | integration test `[006-AC21] marks a sum that differs from the price` |
| 006-AC22 | T4 | integration test `[006-AC22] says that AI could not read the sum or the date` |
| 006-AC23 | T4 | integration test `[006-AC23] marks the same file or operation from any buyer and shows the earlier receipt` |
| 006-AC24 | T5 | integration test `[006-AC24] keeps the book closed until the owner accepts` |
| 006-AC25 | T5 | integration test `[006-AC25] opens the book for 30 days from accepting and tells the buyer` |
| 006-AC26 | T5 | integration test `[006-AC26] shows the reason of a refusal and allows a new receipt` |
| 006-AC27 | T5 | integration test `[006-AC27] does not reject without a reason` |
| 006-AC28 | T5 | integration test `[006-AC28] opens only 30 days after a double press` |
| 006-AC29 | T5 | e2e test `[006-AC29] says that there are no receipts to check` |
| 006-AC30 | T7 | integration test `[006-AC30] reminds once, three days before the end` |
| 006-AC31 | T2 | integration test `[006-AC31] closes reading, AI and tests after 30 days` |
| 006-AC32 | T2 | integration test `[006-AC32] keeps place, results and rating after the end` |
| 006-AC33 | T5 | integration test `[006-AC33] adds 30 days to the end, or counts from accepting when it has passed` |
| 006-AC34 | T8 | integration test `[006-AC34] keeps the same daily limit for a buyer` |
| 006-AC35 | T5 | integration test `[006-AC35] cancels a wrong purchase, removes its 30 days and tells the reason` |
| 006-AC36 | T2 | integration test `[006-AC36] does not count days while the book is hidden` |
| 006-AC40 | T1 | integration test `[006-AC40] offers 3000 points, accepts another number and refuses zero` |
| 006-AC41 | T6 | e2e test `[006-AC41] shows both prices and the reader's points` |
| 006-AC42 | T6 | integration test `[006-AC42] counts earlier and improved points` |
| 006-AC43 | T6 | integration test `[006-AC43] takes the points, opens the book for 30 days and leaves the rating as it was`; e2e test `[006-AC43] takes the points, opens the book for 30 days and leaves the rating as it was` |
| 006-AC44 | T6 | e2e test `[006-AC44] shows how many points are missing and offers free books` |
| 006-AC45 | T6 | integration test `[006-AC45] takes points once after a double press or a lost connection` |
| 006-AC46 | T6 | integration test `[006-AC46] adds 30 days to an open book` |
| 006-AC47 | T7 | integration test `[006-AC47] shows books opened for points with points and days left`; e2e test `[006-AC47] shows books opened for points with points and days left` |
| 006-AC49 | T8 | integration test `[006-AC49] treats a book opened for points as bought on every book endpoint` |
| 006-AC48 | T6 | integration test `[006-AC48] refuses adding or taking points by a direct request` |
| 006-AC90 | T9 | e2e test `[006-AC90] shows failure with retry and makes no second receipt` |
| 006-AC91 | T9 | e2e test `[006-AC91] shows screens and notifications in three languages` |
| 006-AC92 | T9 | e2e test `[006-AC92] has no sideways scroll at 360 px and on a computer` |
| 006-AC93 | T9 | integration test `[006-AC93] refuses the receipt file to an admin and to strangers` |
| 006-AC94 | T2 | integration test `[006-AC94] refuses reading, AI and tests without access and offers both ways to open it` |
| 006-AC95 | T9 | integration test `[006-AC95] refuses prices, card and decisions to everyone except the owner` |

## Risks
- AI can misread a receipt; it only marks, the owner looks at the money in his bank.
- A person can send a drawn receipt. The site cannot prove a transfer; the owner must compare it with the bank.
- 3000 points may be too easy or too hard: a book with 10 chapters gives up to 1200. The owner can change the number per book.
- AC49 also covers sound, translation, family, club and book of the month. Those parts come later; the shared endpoint test of T8 fails if they skip the check.

## Log
- 2026-12-30 — created.
