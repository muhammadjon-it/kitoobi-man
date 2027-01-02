## Что и зачем
Гость видит только главную. Любой путь внутрь (каталог, книга, класс, поиск, прямая ссылка) открывает окно входа, а после входа — то, что он хотел открыть. На телефоне внизу появилась панель, каталог стал удобнее.

## Как
- Сервер отказывает в данных книг без входа; главная получает книги отдельным запросом.
- Одно окно с двумя вкладками; без программы страницы работает отдельная страница входа с той же целью.

## Критерии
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

## Как проверить
Открыть главную гостем, нажать на обложку, войти: откроется эта книга. Открыть `/profile` гостем: появится окно, после входа — профиль.

## Отличия и не сделано
- «Один вопрос учителю AI без регистрации» заменён на 10 вопросов в день после входа.

## Риски
- Старые открытые ссылки гостя на каталог теперь ведут на главную с окном входа.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
