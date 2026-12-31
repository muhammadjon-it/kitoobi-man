import { now } from "@/shared/clock";
import { AppError } from "../common/errors";

const DOWN_MS = 60 * 1000;
const downUntil = new Map<string, number>();

/**
 * After a failed call a service counts as down for a minute, for everyone (D4): an unknown account
 * then gets the same answer as a known one.
 */
export async function guarded<T>(service: string, call: () => Promise<T>): Promise<T> {
  if ((downUntil.get(service) ?? 0) > now().getTime()) throw new AppError("service_down");
  try {
    return await call();
  } catch {
    downUntil.set(service, now().getTime() + DOWN_MS);
    console.error(`Service failed: ${service}`);
    throw new AppError("service_down");
  }
}

export function resetBreakers(): void {
  downUntil.clear();
}
