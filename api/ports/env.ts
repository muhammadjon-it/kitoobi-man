// Which adapter each port uses. Stand-ins write to a local folder and never run in production (ADR-0007).
type Env = Record<string, string | undefined>;

export const PORT_SETTINGS = ["SMS_PROVIDER", "MAIL_PROVIDER"] as const;

export function provider(setting: (typeof PORT_SETTINGS)[number], env: Env = process.env): string {
  return env[setting] ?? "outbox";
}

/** Only said aloud, by `npm run dev` and the tests: a server where nobody set NODE_ENV must not show codes and links. */
export const onDevelopersComputer = (env: Env = process.env): boolean => env.NODE_ENV === "development" || env.NODE_ENV === "test";

export function assertProductionPorts(env: Env = process.env): void {
  if (onDevelopersComputer(env)) return;
  const standIns = PORT_SETTINGS.filter((setting) => provider(setting, env) === "outbox");
  if (standIns.length > 0) throw new Error(`Set a real service in ${standIns.join(", ")}: the local stand-in is not allowed in production.`);
  if (env.AI_PROVIDER === "off") throw new Error("Remove AI_PROVIDER=off: it is for tests and finds no chapters.");
  if (!env.SITE_URL) throw new Error("Set SITE_URL: the links in letters begin with it.");
}
