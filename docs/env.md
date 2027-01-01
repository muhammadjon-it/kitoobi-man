# Settings read from the environment

Nothing here is needed on the developer's computer; every value has a local default.

| Name | Meaning | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL address | `postgres://kitobi@127.0.0.1:5439/kitobi` |
| `PG_BIN` | Folder with `initdb` and `postgres` | newest under `C:/Program Files/PostgreSQL` |
| `FILE_DIR` | Folder for books and pictures | `.data/files` |
| `SITE_URL` | Address of the site, used in e-mail links; production does not start without it | `http://localhost:3000` |
| `API_PORT` | Port of the backend (NestJS); it listens only on this computer | `4000` |
| `API_URL` | Where the site finds the backend | `http://127.0.0.1:4000` |
| `OUTBOX_DIR` | Folder of the local SMS and mail stand-ins | `.data/outbox` |
| `MAX_PDF_MB` | Largest book that can be uploaded | `100` |
| `AI_PROVIDER` | `claude` asks Claude for chapters; `off` finds nothing (tests; not allowed in production) | `claude` |
| `ANTHROPIC_API_KEY` | Access to Claude; `ant auth login` also works on your own computer. Without either, chapters are typed by hand | none |
| `AI_MODEL` | Claude model | `claude-opus-5-6` |
| `MAIL_PROVIDER` | `smtp` sends letters through a mail company; `outbox` writes them to `.data/outbox` (only with `NODE_ENV` `development` or `test`) | `outbox` |
| `SMTP_HOST`, `SMTP_PORT` | Address of the mail company; port `465` is encrypted from the start, any other must offer STARTTLS | none, `587` |
| `SMTP_USER`, `SMTP_PASSWORD` | Name and password for the mail company | none |
| `MAIL_FROM` | Who the letters are from, for example `Китоби ман <no-reply@…>` | none |
| `SMS_PROVIDER` | `none`: no SMS company yet, recovery by phone says that the service is down; `outbox` as above | `outbox` |
| `NODE_ENV` | `npm run dev` sets `development`. Anything else, also nothing, counts as production: the backend and the worker do not start with a stand-in | none |

Secrets are set in the environment of the server only, never in a file of the repository.
