// Which adapter each port uses. Stand-ins write to a local folder and never run in production (ADR-0007).
type Env = Record<string, string | undefined>;

export const PORT_SETTINGS = ["SMS_PROVIDER", "MAIL_PROVIDER"] as const;

export function provider(setting: (typeof PORT_SETTINGS)[number], env: Env = process.env): string {
  return env[setting] ?? "outbox";
}

export function assertProductionPorts(env: Env = process.env): void {
  if (env.NODE_ENV !== "production") return;
  const standIns = PORT_SETTINGS.filter((setting) => provider(setting, env) === "outbox");
  if (standIns.length > 0) throw new Error(`Set a real service in ${standIns.join(", ")}: the local stand-in is not allowed in production.`);
}
