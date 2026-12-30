---
status: approved
change: "002"
spec: changes/002-book-market/spec.md
created: 2026-12-30
---

# 002 — Plan

## Approach
The market is a second catalogue with its own rules: listings, seller contacts, wanted books and complaints. Two parts of it are built for everyone after it: notifications (bell and phone) and complaints with an admin decision. Contacts never enter a page for a guest; they come from a separate request that checks sign-in. Photos are re-encoded on the server, so a broken file and the place hidden inside a phone photo are both removed.

## Decisions
- D1 — Contacts come only from `GET /api/ads/[id]/contacts` for signed-in people. Reason: the page itself can then be shown to guests and search engines without a leak (AC11).
- D2 — Photos are converted to WebP with `sharp` at 1600 px and without metadata. Reason: phone photos carry the coordinates of the seller's home.
- D3 — Complaints are one table for all kinds of targets (`ad` now, `review` in 005, `comment` in 013). Reason: one page for the admin and one rule "one open complaint per person".
- D4 — A warning is its own row linked to the listing and can be lifted. "Has a warning" means a row that is not lifted. Reason: AC47 and AC48 follow from it directly.
- D5 — Every message goes through `notify(userId, kind, params)`; the text is made in the reader's language when shown. Reason: a later change of language changes old messages too, and each new part adds only a kind.
- D6 — Phone notifications use Web Push with our own VAPID keys (`web-push`), a service worker and a web manifest. The service worker does nothing else. Reason: reading without the internet is not part of the site.
- D7 — A wanted book is matched by a job after a listing appears, with the folded text of 001; a unique row "person, listing" prevents a second message.
- D8 — The list of cities and districts is a data file with names in three languages and a stable code. It is compiled from an official list and shown to the owner in T2. Reason: names must not be invented.
- D9 — A photo may be up to 10 MB (`MAX_PHOTO_MB`), a technical setting.

## Contracts
- Tables: `users` gets `city`, `seller_phone`, `seller_address`, `blocked_at`, `blocked_reason`; `ads` (seller_id, title, author, kind `sale`, `rent`, `swap`; price in dirams, rent_days, swap_title, condition `new`, `excellent`, `good`, `used`; is_class_set, grade, books_count, city, phone, address, status `active`, `rented`, `closed`, `hidden_admin`, `review`, `off_blocked`; close_reason, search_text), `ad_photos`, `wanted_books`, `wanted_hits` (user_id, ad_id unique), `complaints` (target_type, target_id, author_id, reason, text, status), `warnings` (user_id, target, reason, lifted_at), `notifications` (user_id, kind, params, link, read_at), `push_subscriptions`, `notification_settings`.
- Routes: `GET, POST /api/ads`, `GET, PATCH /api/ads/[id]`, `GET /api/ads/[id]/contacts`, `POST /api/ads/[id]/status`, `POST /api/ads/[id]/photos`, `GET, POST, DELETE /api/wanted`, `POST /api/complaints`, `GET /api/admin/complaints`, `POST /api/admin/complaints/[id]/decision`, `POST /api/admin/users/[id]/block`, `POST /api/owner/users/[id]/unblock`, `GET /api/notifications`, `POST /api/notifications/read`, `POST, DELETE /api/push`, `PATCH /api/me/notifications`.
- `notify(userId, kind, params, link)`; kinds of this part: `wanted_found`, `ad_warning`, `ad_returned`, `ad_fix_rejected`. Each kind says whether the phone part can be switched off.
- `PushSender` port; job `push.send`, job `wanted.match { adId }`.

## Files
- Create: `src/db/schema/market.ts`, `src/db/schema/notifications.ts`, `src/server/market/`, `src/server/complaints/`, `src/server/notifications/`, `src/app/market/`, `src/app/notices/`, `src/app/admin/complaints/`, `public/sw.js`, `src/app/manifest.ts`, `src/data/cities.ts`.
- Modify: `src/server/accounts/login.ts` (blocked account), `src/ui/shell.tsx` (bell), `src/app/profile/page.tsx` (city, notification settings).

## Tasks
- [ ] T1 — Add notifications: tables, notify(), bell with the unread number, notices page · AC: 002-AC60, 002-AC61, 002-AC65 · files: src/db/schema/notifications.ts, src/server/notifications/notify.ts, src/server/notifications/kinds.ts, src/app/api/notifications/route.ts, src/ui/bell.tsx, src/app/notices/page.tsx, src/server/notifications/notify.test.ts, e2e/002-notices.spec.ts
- [ ] T2 — Add the list of cities and districts of Tajikistan and the choice of a city on the market and in the profile · AC: 002-AC1, 002-AC2 · files: src/data/cities.ts, src/server/accounts/city.ts, src/ui/city-picker.tsx, src/server/accounts/city.test.ts
- [ ] T3 — Add phone notifications: permission, iPhone hint, subscription, sending, settings by kind · AC: 002-AC62, 002-AC63, 002-AC64 · files: src/server/ports/push.ts, src/server/notifications/push.ts, src/app/api/push/route.ts, public/sw.js, src/app/manifest.ts, src/ui/push-prompt.tsx, src/server/notifications/push.test.ts
- [ ] T4 — Add the listing model and its rules for sale, rent, swap and class set · AC: 002-AC14, 002-AC15, 002-AC26, 002-AC16 · files: src/db/schema/market.ts, src/server/market/ad-rules.ts, src/server/market/ad-rules.test.ts
- [ ] T5 — Add photo upload with cleaning and limits · AC: 002-AC17, 002-AC18 · files: src/server/market/photos.ts, src/app/api/ads/[id]/photos/route.ts, src/ui/photo-picker.tsx, src/server/market/photos.test.ts
- [ ] T6 — Add placing and editing a listing with the form of the design · AC: 002-AC12, 002-AC13, 002-AC19, 002-AC94, 002-AC15, 002-AC16 · files: src/server/market/ads.ts, src/app/api/ads/route.ts, src/app/market/new/page.tsx, src/ui/ad-form.tsx, src/server/market/ads.test.ts, e2e/002-market.spec.ts
- [ ] T7 — Add the market page: cards, own city first, search and filters, empty states · AC: 002-AC3, 002-AC4, 002-AC5, 002-AC6, 002-AC7, 002-AC8, 002-AC25 · files: src/server/market/search.ts, src/app/market/page.tsx, src/ui/ad-card.tsx, src/server/market/search.test.ts, e2e/002-market.spec.ts
- [ ] T8 — Add the listing page and the protected contacts · AC: 002-AC9, 002-AC10, 002-AC11 · files: src/server/market/contacts.ts, src/app/api/ads/[id]/contacts/route.ts, src/app/market/[id]/page.tsx, src/server/market/contacts.test.ts
- [ ] T9 — Add closing, renting out and return, and the page My listings · AC: 002-AC20, 002-AC21, 002-AC22, 002-AC23, 002-AC24 · files: src/server/market/status.ts, src/app/api/ads/[id]/status/route.ts, src/app/market/mine/page.tsx, src/server/market/status.test.ts
- [ ] T10 — Add wanted books and their messages · AC: 002-AC30, 002-AC31, 002-AC32, 002-AC33, 002-AC34, 002-AC35 · files: src/server/market/wanted.ts, src/app/api/wanted/route.ts, src/app/market/wanted/page.tsx, src/worker/jobs/match-wanted.ts, src/server/market/wanted.test.ts
- [ ] T11 — Add complaints and the admin page with decisions · AC: 002-AC40, 002-AC41, 002-AC42, 002-AC43, 002-AC44, 002-AC51 · files: src/db/schema/complaints.ts, src/server/complaints/complaints.ts, src/app/api/complaints/route.ts, src/app/api/admin/complaints/route.ts, src/app/api/admin/complaints/[id]/decision/route.ts, src/app/admin/complaints/page.tsx, src/server/complaints/complaints.test.ts, e2e/002-complaints.spec.ts
- [ ] T12 — Add the way back of a hidden listing: fix, review, return, refusal, lifted warning · AC: 002-AC45, 002-AC46, 002-AC47, 002-AC52 · files: src/server/market/moderation.ts, src/server/market/moderation.test.ts, src/app/admin/complaints/page.tsx
- [ ] T13 — Add blocking after a repeated violation and unblocking by the owner · AC: 002-AC48, 002-AC49, 002-AC50 · files: src/server/accounts/block.ts, src/app/api/admin/users/[id]/block/route.ts, src/app/api/owner/users/[id]/unblock/route.ts, src/server/accounts/login.ts, src/server/accounts/block.test.ts
- [ ] T14 — Walk every screen, language and failure of this part; direct requests without rights · AC: 002-AC90, 002-AC91, 002-AC92, 002-AC93 · files: e2e/002-walk.spec.ts, src/server/market/rights.test.ts

## Coverage matrix
| AC | Task | Proven by |
|---|---|---|
| 002-AC1 | T2 | e2e test `[002-AC1] offers a city on the first visit, remembers it and can be closed without a choice` |
| 002-AC2 | T2 | integration test `[002-AC2] shows listings of the new city first and keeps the city of own listings` |
| 002-AC3 | T7 | e2e test `[002-AC3] shows photo, title, kind, price or wanted book, rent days, city and condition` |
| 002-AC4 | T7 | integration test `[002-AC4] puts the reader's city first and new listings first inside each group` |
| 002-AC5 | T7 | integration test `[002-AC5] shows all cities, new first, without a city or without sign-in` |
| 002-AC6 | T7 | integration test `[002-AC6] combines search, kind, city and class set and folds Tajik letters` |
| 002-AC7 | T7 | e2e test `[002-AC7] says that the city has no listings and shows other cities` |
| 002-AC8 | T7 | e2e test `[002-AC8] says that nothing was found, resets the choice and offers to wish for the book` |
| 002-AC25 | T7 | e2e test `[002-AC25] invites to place the first listing on an empty market` |
| 002-AC9 | T8 | e2e test `[002-AC9] shows all photos and data of the listing and the seller's name` |
| 002-AC10 | T8 | e2e test `[002-AC10] shows phone and address to a signed-in person and copies the number` |
| 002-AC11 | T8 | integration test `[002-AC11] gives no contacts to a guest, neither in the page nor on a direct request` |
| 002-AC12 | T6 | integration test `[002-AC12] publishes a listing of an adult without an author name`; e2e test `[002-AC12] publishes a listing of an adult without an author name` |
| 002-AC26 | T4 | unit test `[002-AC26] accepts only the four conditions` |
| 002-AC13 | T6 | integration test `[002-AC13] refuses a person under 18 and explains that a parent places the book`; e2e test `[002-AC13] refuses a person under 18 and explains that a parent places the book` |
| 002-AC14 | T4 | unit test `[002-AC14] demands the fields of the chosen kind` |
| 002-AC15 | T4, T6 | unit test `[002-AC15] refuses empty fields, a price of zero, a rent under one day and no photo` |
| 002-AC16 | T4, T6 | unit test `[002-AC16] demands a grade and a number of books for a class set of any kind` |
| 002-AC17 | T5 | integration test `[002-AC17] accepts from 1 to 5 photos and removes the place data inside them` |
| 002-AC18 | T5 | integration test `[002-AC18] names the reason and the allowed size of a bad photo and keeps the other fields`; e2e test `[002-AC18] names the reason and the allowed size of a bad photo and keeps the other fields` |
| 002-AC19 | T6 | integration test `[002-AC19] shows changes of an active listing at once` |
| 002-AC20 | T9 | integration test `[002-AC20] removes a sold, given or withdrawn listing and keeps it in My listings` |
| 002-AC21 | T9 | integration test `[002-AC21] hides a rented listing` |
| 002-AC22 | T9 | integration test `[002-AC22] returns a listing to the market after the book came back` |
| 002-AC23 | T9 | integration test `[002-AC23] shows others only that the listing is no longer shown, without contacts` |
| 002-AC24 | T9 | e2e test `[002-AC24] invites a seller without listings to place the first` |
| 002-AC30 | T10 | integration test `[002-AC30] saves a wanted title` |
| 002-AC31 | T10 | integration test `[002-AC31] sends nothing about a removed title` |
| 002-AC32 | T10 | integration test `[002-AC32] reports a new listing from any city with book, kind and city` |
| 002-AC33 | T10 | integration test `[002-AC33] does not report own listings and never reports one twice` |
| 002-AC34 | T10 | integration test `[002-AC34] refuses an empty or repeated title and says why` |
| 002-AC35 | T10 | e2e test `[002-AC35] explains an empty list` |
| 002-AC40 | T11 | integration test `[002-AC40] passes a complaint with a reason to admins and the owner`; e2e test `[002-AC40] passes a complaint with a reason to admins and the owner` |
| 002-AC41 | T11 | integration test `[002-AC41] refuses a second complaint while the first is open` |
| 002-AC42 | T11 | e2e test `[002-AC42] shows the listing, the seller, reasons, the number of people and old warnings` |
| 002-AC43 | T11 | integration test `[002-AC43] hides the listing and warns the seller with the written reason` |
| 002-AC44 | T11 | integration test `[002-AC44] closes the complaint and keeps the listing` |
| 002-AC45 | T12 | integration test `[002-AC45] sends a fixed listing to review and not to the market` |
| 002-AC46 | T12 | integration test `[002-AC46] returns an accepted listing and tells the seller` |
| 002-AC52 | T12 | integration test `[002-AC52] keeps a badly fixed listing hidden with a reason and without a new warning` |
| 002-AC47 | T12 | integration test `[002-AC47] returns a wrongly hidden listing and lifts the warning` |
| 002-AC48 | T13 | integration test `[002-AC48] offers blocking only when a warning already exists` |
| 002-AC49 | T13 | integration test `[002-AC49] ends all sessions, hides the listings and tells the reason only after the right password` |
| 002-AC50 | T13 | integration test `[002-AC50] lets the person in again and leaves listings hidden by an admin hidden` |
| 002-AC51 | T11 | e2e test `[002-AC51] says that there are no complaints` |
| 002-AC60 | T1 | integration test `[002-AC60] shows a new event under the bell with text, date, link and the unread number`; e2e test `[002-AC60] shows a new event under the bell with text, date, link and the unread number` |
| 002-AC61 | T1 | integration test `[002-AC61] lowers the unread number after opening one or reading all` |
| 002-AC62 | T3 | integration test `[002-AC62] sends an allowed notification to the phone and explains the home screen step on an iPhone`; browser walk: sends an allowed notification to the phone and explains the home screen step on an iPhone |
| 002-AC63 | T3 | e2e test `[002-AC63] keeps messages on the site after a refusal and never asks again` |
| 002-AC64 | T3 | integration test `[002-AC64] does not push a switched-off kind but shows it under the bell, and always pushes a warning` |
| 002-AC65 | T1 | e2e test `[002-AC65] explains what the site reports when there is nothing yet` |
| 002-AC90 | T14 | e2e test `[002-AC90] shows a clear failure with retry and keeps the typed listing` |
| 002-AC91 | T14 | e2e test `[002-AC91] shows screens and notifications in three languages and leaves listings as written` |
| 002-AC92 | T14 | e2e test `[002-AC92] has no sideways scroll at 360 px and on a computer` |
| 002-AC93 | T14 | integration test `[002-AC93] refuses changing another's listing, reading complaints and blocking without rights` |
| 002-AC94 | T6 | e2e test `[002-AC94] returns a guest to placing, complaining or wishing after sign-in` |

## Risks
- Phone notifications work only over HTTPS or on localhost; on a real phone they can be checked after the site has an address. On localhost they are checked in Chrome on the computer.
- An iPhone shows them only after the site is added to the home screen; this is Apple's rule.
- The list of cities must be compared with an official source; the owner looks at it once.
- Sharp cannot open the iPhone HEIC format; the file field asks for JPEG, PNG or WebP, and Safari converts the photo itself. Checked on a real iPhone before launch.

## Log
- 2026-12-30 — created.
