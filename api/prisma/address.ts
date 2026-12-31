/** Where the database is; the default is the project's own PostgreSQL on this computer (ADR-0002). */
export const databaseUrl = (): string => process.env.DATABASE_URL ?? "postgres://kitobi@127.0.0.1:5439/kitobi";
