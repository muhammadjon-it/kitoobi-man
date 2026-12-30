import { Client } from "pg";

export const E2E_DATABASE_URL = "postgres://kitobi@127.0.0.1:5439/kitobi_e2e";

export async function sql<T extends Record<string, unknown>>(query: string, values: unknown[] = []): Promise<T[]> {
  const client = new Client({ connectionString: E2E_DATABASE_URL });
  await client.connect();
  try {
    return (await client.query(query, values)).rows as T[];
  } finally {
    await client.end();
  }
}

/** Gives the account a role; there is one owner, so the earlier one becomes a reader. */
export async function setRole(email: string, role: "reader" | "admin" | "owner"): Promise<void> {
  if (role === "owner") await sql("update users set role = 'reader' where role = 'owner'");
  await sql("update users set role = $1 where email = $2", [role, email]);
}
