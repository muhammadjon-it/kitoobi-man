---
status: review
change: "017"
---

# 017 — Evidence

Проверено 2027-01-01 на ветке `work/2026-12-31-017-full-main-page`: компьютер (Chrome), телефон 360 px (Chrome) и Safari (WebKit, 360 px).

## Evidence
| AC | Status | Evidence |
|---|---|---|
| 017-AC1 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC1.png |
| 017-AC2 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC2.png |
| 017-AC3 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); api/catalog/main-page.test.ts; снимок evidence/017-AC3.png |
| 017-AC4 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC4.png |
| 017-AC5 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC5.png |
| 017-AC6 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC6.png |
| 017-AC7 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC7.png |
| 017-AC8 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC8.png |
| 017-AC9 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC9.png |
| 017-AC10 | ✅ | e2e/017-main.spec.ts (desktop, phone, webkit); снимок evidence/017-AC10.png |

## Checks
- [x] typecheck — `npx tsc --noEmit`, 0 ошибок
- [x] lint — `npx eslint .`, 0 замечаний
- [x] tests — `npm test` и экранные тесты в трёх видах прошли; сборка `npm run build` успешна
- [ ] review (gate 4) — отдельной проверки четырьмя проверяющими не было

## Not done
- ничего

## Unsure about
- ↔ Отличия от макета: текст мельче, вместо кнопок языка список, часть подписей мягче. Это пришло с GitHub в коммите `4fa4c6a`.
- 2027-01-01 исправлено: при переходе к крайней обложке страница сдвигалась вбок и заголовок обрезался. Проверка добавлена в тест 017-AC1.
