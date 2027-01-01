// Which adapter each port uses. Stand-ins write to a local folder and never run in production (ADR-0007).
type Env = Record<string, string | undefined>;

/** The services that may run in production; "none" says honestly that no code can be sent. */
const REAL = { SMS_PROVIDER: ["none"], MAIL_PROVIDER: ["smtp"] };
type Setting = keyof typeof REAL;

export const provider = (setting: Setting, env: Env = process.env): string => env[setting] ?? "outbox";

/** Only said aloud, by `npm run dev` and the tests: a server where nobody set NODE_ENV must not show codes and links. */
export const onDevelopersComputer = (env: Env = process.env): boolean => env.NODE_ENV === "development" || env.NODE_ENV === "test";

export function assertProductionPorts(env: Env = process.env): void {
  if (onDevelopersComputer(env)) return;
  const wrong = (Object.keys(REAL) as Setting[]).filter((setting) => !REAL[setting].includes(provider(setting, env)));
  if (wrong.length > 0) throw new Error(`Set a real service: ${wrong.map((setting) => `${setting}=${REAL[setting].join(" or ")}`).join(", ")}. The local stand-in is not allowed in production.`);
  const empty = ["SMTP_HOST", "MAIL_FROM"].filter((name) => !env[name]);
  if (empty.length > 0) throw new Error(`Set ${empty.join(" and ")}: letters cannot be sent without them.`);
  if (env.AI_PROVIDER === "off") throw new Error("Remove AI_PROVIDER=off: it is for tests and finds no chapters.");
  if (!env.SITE_URL) throw new Error("Set SITE_URL: the links in letters begin with it.");
}
