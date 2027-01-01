---
status: review
change: "016"
---

# 016 — Evidence

Проверено 2027-01-01 на ветке `work/2026-12-31-017-full-main-page`: компьютер (Chrome), телефон 360 px (Chrome) и Safari (WebKit, 360 px).

## Evidence
| AC | Status | Evidence |
|---|---|---|
| 016-AC1 | ✅ | все тесты частей 001, 014 и 015 прошли на новом стеке: `e2e/001-*`, `e2e/014-main`, `e2e/015-design` (desktop, phone, webkit) |
| 016-AC2 | ✅ | api/prisma/ensure.test.ts |
| 016-AC3 | ✅ | api/common/access.guard.test.ts |
| 016-AC4 | ✅ | e2e/016-stack.spec.ts (desktop, phone, webkit), повторный запуск: в первом ошибался сам тест, он принимал чужой ответ за ответ на загрузку |
| 016-AC5 | ✅ | e2e/016-stack.spec.ts (desktop, phone, webkit); снимок evidence/016-AC5.png |
| 016-AC6 | ✅ | e2e/016-stack.spec.ts (desktop, phone, webkit); снимок evidence/016-AC6.png |
| 016-AC7 | ✅ | e2e/016-stack.spec.ts (desktop); снимок evidence/016-AC7.png |

## Checks
- [x] typecheck — `npx tsc --noEmit`, 0 ошибок
- [x] lint — `npx eslint .`, 0 замечаний
- [x] tests — `npm test` и экранные тесты в трёх видах прошли; сборка `npm run build` успешна
- [ ] review (gate 4) — отдельной проверки этой части не было; её код входов, каталога и загрузки прошёл проверку в части 001

## Not done
- ничего

## Unsure about
- База прежней версии проверена на копии. Сам перенос базы владельца сделан 2026-12-31, копия до него лежит в `.data/backup`.
