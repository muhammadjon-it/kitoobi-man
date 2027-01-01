---
status: review
change: "003"
---

# 003 — Evidence

Первая версия (MVP): чтение с листанием, место чтения и «Мои книги» — задачи T1, T4, T5, T6, T7, T12. Остальные задачи части остаются открытыми.

## Evidence
| AC | Status | Evidence |
|---|---|---|
| 003-AC1 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); src/ui/reader/pager.test.ts ; снимок evidence/003-AC1.png |
| 003-AC2 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); src/ui/reader/pager.test.ts ; снимок evidence/003-AC2.png |
| 003-AC3 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); src/ui/reader/pager.test.ts ; снимок evidence/003-AC3.png |
| 003-AC4 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit) ; снимок evidence/003-AC4.png |
| 003-AC5 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); src/ui/reader/pager.test.ts ; снимок evidence/003-AC5.png |
| 003-AC6 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit) ; снимок evidence/003-AC6.png |
| 003-AC7 | ✅ | api/reading/position.test.ts, src/ui/reader/use-place.test.tsx  |
| 003-AC10 | ❌ | не сделано, задача T9 |
| 003-AC11 | ❌ | не сделано, задача T9 |
| 003-AC12 | ❌ | не сделано, задача T9 |
| 003-AC13 | ❌ | не сделано, задача T9 |
| 003-AC20 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); api/reading/position.test.ts, src/ui/reader/use-place.test.tsx ; снимок evidence/003-AC20.png |
| 003-AC21 | ✅ | api/reading/position.test.ts, src/ui/reader/use-place.test.tsx  |
| 003-AC22 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); api/reading/my-books.test.ts ; снимок evidence/003-AC22.png |
| 003-AC23 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit) ; снимок evidence/003-AC23.png |
| 003-AC24 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); api/reading/position.test.ts ; снимок evidence/003-AC24.png |
| 003-AC30 | ❌ | не сделано, задача T8 |
| 003-AC31 | ❌ | не сделано, задача T2, T8 |
| 003-AC32 | ❌ | не сделано, задача T8 |
| 003-AC33 | ⚠️ | сделаны картинки страниц, в том числе для книг, загруженных раньше: api/catalog/page-maker.test.ts, api/jobs.test.ts, api/work.test.ts. Распознавания текста нет (T2, T3) |
| 003-AC34 | ❌ | не сделано, задача T3 |
| 003-AC40 | ❌ | не сделано и не проверено, задача T11 |
| 003-AC41 | ❌ | не сделано, задача T11 |
| 003-AC42 | ❌ | не сделано и не проверено, задача T11 |
| 003-AC50 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit) ; снимок evidence/003-AC50.png |
| 003-AC51 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); api/reading/my-books.test.ts, api/reading/pages.test.ts ; снимок evidence/003-AC51.png |
| 003-AC52 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); api/reading/my-books.test.ts ; снимок evidence/003-AC52.png |
| 003-AC53 | ✅ | api/reading/pages.test.ts  |
| 003-AC60 | ❌ | не сделано, задача T10 |
| 003-AC61 | ❌ | не сделано, задача T10 |
| 003-AC62 | ❌ | не сделано, задача T10 |
| 003-AC90 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); api/reading/pages.test.ts ; снимок evidence/003-AC90.png |
| 003-AC91 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit); src/i18n/choose-language.test.ts ; снимок evidence/003-AC91.png |
| 003-AC92 | ✅ | e2e/003-reader.spec.ts (desktop, phone, webkit) ; снимок evidence/003-AC92.png |

## Checks
- [x] typecheck — `npx tsc --noEmit`, 0 ошибок
- [x] lint — `npx eslint .`, 0 замечаний
- [x] tests — `npm test`: все прошли. Экранные тесты всего сайта: компьютер 118 из 118, телефон 118 из 118, Safari 116 из 117. В Safari упал 003-AC20 из-за настоящей ошибки: после кнопки «Назад» открывалось и сохранялось старое место. Ошибка исправлена (`src/ui/reader/reader.test.tsx`), тест повторён 8 раз, затем чтение и вход прошли заново во всех трёх браузерах: 73 из 73. Остальные экраны после этого исправления не повторялись
- [x] сборка `npm run build` успешна; сайт запущен с `NODE_ENV=production` на компьютере разработчика: страницы, регистрация и письмо со ссылкой работают
- [x] review (gate 4) — четыре проверяющих и две повторные проверки исправлений; подтверждённые обязательные замечания исправлены. Самое последнее исправление писем и `deploy/restore.sh` проверено тестами, но не отдельным проверяющим

## Отличия от плана
- ↔ Пути файлов другие: после части 016 сервер лежит в `api/`, а не в `src/server`.
- ↔ В базе пока нет столбцов для текста и блоков страницы: они нужны только T2 и T3.
- ↔ Место отправляется вместе с давностью в секундах, а не со временем устройства: часы устройства могут ошибаться.
- ↔ На компьютере обложка стоит одна, дальше чётная страница слева, как в бумажной книге.
- ↔ Если версия книги сменилась во время чтения, открытая страница перезагружается и говорит об обновлении.
- ↔ Если картинка страницы ещё не готова, читатель видит «Страница готовится».

## Not done
- T2, T3, T8, T9, T10, T11: текст страниц и крупный шрифт, ночной режим, автопрокрутка, учёт времени чтения, работа без связи.

## Unsure about
- Новая версия видна читателям сразу после подтверждения глав, даже если её страницы ещё рисуются. Тогда они видят «Страница готовится».
- Книга, на которой фоновая программа падает, снова ставится в очередь. Ограничения на число попыток нет.
- Планшет, открытый на старой странице, при повороте экрана может отправить её как последнее место.
- Часть снимков показывает последний шаг теста, а не сам момент из критерия. Сам момент проверяет тест.
- На настоящем iPhone чтение не проверялось, только в WebKit на Windows.
