---
status: review
change: "001"
---

# 001 — Evidence

Проверено 2027-01-01 на ветке `work/2026-12-31-017-full-main-page` (Next.js + NestJS + Prisma). Экранные тесты шли в трёх видах: компьютер (Chrome), телефон 360 px (Chrome) и Safari (WebKit, 360 px).

## Evidence
| AC | Status | Evidence |
|---|---|---|
| 001-AC1 | ✅ | e2e/001-auth.spec.ts (desktop, phone, webkit); api/accounts/register.test.ts, api/must-not.001.test.ts ; снимок evidence/001-AC1.png |
| 001-AC2 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/register.test.ts, api/accounts/rules.test.ts ; снимок evidence/001-AC2.png |
| 001-AC3 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/register.test.ts ; снимок evidence/001-AC3.png |
| 001-AC4 | ✅ | api/accounts/rules.test.ts |
| 001-AC5 | ✅ | e2e/001-auth.spec.ts, e2e/001-early.spec.ts (desktop, phone, webkit); api/accounts/login.test.ts, api/must-not.001.test.ts ; снимок evidence/001-AC5.png |
| 001-AC6 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/login.test.ts ; снимок evidence/001-AC6.png |
| 001-AC7 | ✅ | e2e/001-auth.spec.ts, e2e/001-profile.spec.ts (desktop, phone, webkit); api/accounts/login.test.ts ; снимок evidence/001-AC7.png |
| 001-AC8 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/lockout.test.ts, api/accounts/recovery.test.ts ; снимок evidence/001-AC8.png |
| 001-AC60 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts, api/ports/ports.test.ts ; снимок evidence/001-AC60.png |
| 001-AC61 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts, api/ports/ports.test.ts ; снимок evidence/001-AC61.png |
| 001-AC62 | ✅ | e2e/001-auth.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts ; снимок evidence/001-AC62.png |
| 001-AC63 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts ; снимок evidence/001-AC63.png |
| 001-AC64 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts ; снимок evidence/001-AC64.png |
| 001-AC65 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts ; снимок evidence/001-AC65.png |
| 001-AC66 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts, api/ports/ports.test.ts ; снимок evidence/001-AC66.png |
| 001-AC70 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/birth-date.test.ts ; снимок evidence/001-AC70.png |
| 001-AC71 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/accounts/birth-date.test.ts ; снимок evidence/001-AC71.png |
| 001-AC72 | ✅ | e2e/001-profile.spec.ts (desktop, phone, webkit); api/accounts/birth-date.test.ts ; снимок evidence/001-AC72.png |
| 001-AC73 | ✅ | e2e/001-profile.spec.ts (desktop, phone, webkit); api/accounts/birth-date.test.ts ; снимок evidence/001-AC73.png |
| 001-AC74 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/accounts/admins.test.ts ; снимок evidence/001-AC74.png |
| 001-AC75 | ✅ | e2e/001-profile.spec.ts (desktop, phone, webkit) ; снимок evidence/001-AC75.png |
| 001-AC10 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit); api/catalog/search.test.ts, api/must-not.001.test.ts ; снимок evidence/001-AC10.png |
| 001-AC11 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/search.test.ts, api/text/fold.test.ts ; снимок evidence/001-AC11.png |
| 001-AC12 | ✅ | e2e/001-catalog.spec.ts, e2e/001-early.spec.ts (desktop, phone, webkit); api/catalog/search.test.ts ; снимок evidence/001-AC12.png |
| 001-AC13 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit) ; снимок evidence/001-AC13.png |
| 001-AC14 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit) ; снимок evidence/001-AC14.png |
| 001-AC15 | ✅ | e2e/001-catalog.spec.ts, e2e/001-failure.spec.ts (desktop, phone, webkit); src/ui/use-api-form.test.tsx ; снимок evidence/001-AC15.png |
| 001-AC20 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit); api/catalog/book-access.test.ts ; снимок evidence/001-AC20.png |
| 001-AC21 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit); api/catalog/book-access.test.ts ; снимок evidence/001-AC21.png |
| 001-AC22 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit); api/catalog/book-access.test.ts, api/catalog/search.test.ts ; снимок evidence/001-AC22.png |
| 001-AC23 | ✅ | api/catalog/book-access.test.ts, src/shared/clock.test.ts |
| 001-AC24 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit) ; снимок evidence/001-AC24.png |
| 001-AC25 | ✅ | e2e/001-auth.spec.ts (desktop, phone, webkit) ; снимок evidence/001-AC25.png |
| 001-AC30 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/books.test.ts ; снимок evidence/001-AC30.png |
| 001-AC31 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/books.test.ts ; снимок evidence/001-AC31.png |
| 001-AC32 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/books.test.ts ; снимок evidence/001-AC32.png |
| 001-AC33 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/books.test.ts, api/pdf/intake.test.ts ; снимок evidence/001-AC33.png |
| 001-AC34 | ✅ | api/catalog/chapter-finder.test.ts, api/text/normalize-tajik.test.ts |
| 001-AC35 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/chapter-finder.test.ts, api/catalog/chapters.test.ts ; снимок evidence/001-AC35.png |
| 001-AC36 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/chapters.test.ts ; снимок evidence/001-AC36.png |
| 001-AC37 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/publish.test.ts ; снимок evidence/001-AC37.png |
| 001-AC38 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/publish.test.ts ; снимок evidence/001-AC38.png |
| 001-AC39 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/publish.test.ts, api/catalog/search.test.ts ; снимок evidence/001-AC39.png |
| 001-AC40 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/versions.test.ts ; снимок evidence/001-AC40.png |
| 001-AC41 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/versions.test.ts ; снимок evidence/001-AC41.png |
| 001-AC42 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/dictionaries.test.ts ; снимок evidence/001-AC42.png |
| 001-AC43 | ✅ | e2e/001-screens.spec.ts (desktop, phone, webkit); api/catalog/dictionaries.test.ts ; снимок evidence/001-AC43.png |
| 001-AC44 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/catalog/books.test.ts ; снимок evidence/001-AC44.png |
| 001-AC50 | ✅ | e2e/001-owner.spec.ts (desktop, phone, webkit); api/common/access.guard.test.ts ; снимок evidence/001-AC50.png |
| 001-AC51 | ✅ | e2e/001-catalog.spec.ts (desktop, phone, webkit); api/catalog/book-access.test.ts, api/must-not.001.test.ts ; снимок evidence/001-AC51.png |
| 001-AC52 | ✅ | e2e/001-auth.spec.ts, e2e/001-profile.spec.ts, e2e/001-walk.spec.ts (desktop, phone, webkit); src/i18n/choose-language.test.ts ; снимок evidence/001-AC52.png |
| 001-AC54 | ✅ | e2e/001-walk.spec.ts (desktop, phone, webkit); src/i18n/choose-language.test.ts ; снимок evidence/001-AC54.png |
| 001-AC53 | ✅ | e2e/001-walk.spec.ts (desktop, phone, webkit) ; снимок evidence/001-AC53.png |

## Checks
- [x] typecheck — `npx tsc --noEmit`, 0 ошибок
- [x] lint — `npx eslint .`, 0 замечаний
- [x] tests — `npm test`: 92 из 92; экранные: 301 прошли, 2 пропущены намеренно (016-AC7 нужен только на компьютере), 3 раза упал один тест 016-AC4 из-за ошибки в самом тесте; после исправления он прошёл во всех трёх браузерах
- [x] review (gate 4) — четыре проверяющих, затем повторная проверка; все подтверждённые замечания исправлены, сначала тестом, потом кодом

## Not done
- SMS: компании нет, вход по телефону не может восстановить пароль сам. На сервере (`SMS_PROVIDER=none`) сайт говорит, что служба недоступна.
- Письма: отправка через SMTP готова и проверена на местном почтовом сервере для тестов (`api/ports/smtp.test.ts`). Через настоящую почтовую компанию письмо ещё не отправлялось: нет её доступа.
- Поиск глав настоящим AI не запускался: 001-AC34 доказан с подставным AI, ключа сервиса нет.
- Ограничения по адресу компьютера для входа, регистрации и писем нет: его ставит сервер при запуске сайта.

## Unsure about
- AC4, AC23 и AC34 доказаны только тестами сервера: своего экрана у них нет. `check.mjs evidence` ищет тесты в `src/` и `e2e/`, поэтому может назвать их недоказанными; тесты лежат в `api/`.
- Часть снимков показывает последний шаг теста, а не сам момент из критерия (например AC5, AC7, AC10). Сам момент проверяет тест.
- Несколько тестов изменены после первого запуска: повтор отправки с паролем, вход. Экранный файл `001-screens` написан после кода, поэтому красного запуска у него нет.
- Решения владельца, которых нет в ТЗ: может ли админ одобрить собственный запрос на дату рождения; можно ли назначить админом человека с неподтверждённым телефоном.
- Часть 001 уже была в `main` до этой проверки, поэтому сравнение для проверяющих взято от её первого коммита.
- Команды в `workflow.config.json` пусты, проверки запускались через `npm`.
