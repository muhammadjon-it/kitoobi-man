---
status: review
change: "018"
---

# 018 — Evidence

Проверено 2027-01-02 на ветке `work/2027-01-01-018-login-first`: компьютер (Chrome), телефон 360 px (Chrome) и Safari (WebKit, 360 px).

## Evidence
| AC | Status | Evidence |
|---|---|---|
| 018-AC1 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC1.png |
| 018-AC2 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC2.png |
| 018-AC3 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC3.png |
| 018-AC4 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); api/accounts/recovery.test.ts; снимок evidence/018-AC4.png |
| 018-AC5 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC5.png |
| 018-AC6 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC6.png |
| 018-AC7 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC7.png |
| 018-AC8 | ✅ | api/catalog/book-access.test.ts, api/catalog/main-page.test.ts |
| 018-AC9 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC9.png |
| 018-AC10 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC10.png |
| 018-AC11 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC11.png |
| 018-AC12 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC12.png |
| 018-AC13 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC13.png |
| 018-AC14 | ✅ | e2e/018-login-first.spec.ts (desktop, phone, webkit); снимок evidence/018-AC14.png |

## Checks
- [x] typecheck — `npx tsc --noEmit`, 0 ошибок
- [x] lint — `npx eslint .`, 0 ошибок
- [x] tests — `npx vitest run`: 135 из 135; экранные тесты прошли в трёх видах (полный прогон до последней правки, после неё повторены 018 и связанные); `npm run build` успешна
- [x] review (gate 4) — две проверки (`aw:review-ac`, `aw:review-tests`); обе блокирующие находки исправлены: цель терялась в шапке до загрузки программы (AC9) и в письме для нового пароля (AC4)

## Not done
- ничего

## Unsure about
- ↔ Старые тесты изменены под 018: 001-AC50, 003-AC50 (гость видит окно входа, а не отдельную страницу); 014-AC2, AC3, AC7, AC11 теперь доказаны тестами 018; 014-AC9 проверяется и для гостя.
- ↔ «Один вопрос учителю AI без регистрации» заменён на 10 бесплатных вопросов в день после входа.
- Возраст книг проставлен исполнителем `[ASSUMPTION]`; владелец может менять его на странице книги.
