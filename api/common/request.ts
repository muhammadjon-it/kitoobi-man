import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import type { SessionUser } from "@/shared/roles";
import { AppError } from "./errors";

export type SiteRequest = Request & { user: SessionUser | null };

const JSON_LIMIT = 1024 * 1024;
const requestOf = (context: ExecutionContext) => context.switchToHttp().getRequest<SiteRequest>();

/** The signed-in person, or null for a guest. On a route with `@Needs` it is never null. */
export const Me = createParamDecorator((_: unknown, context: ExecutionContext) => requestOf(context).user);

/** The JSON object a screen has sent. It is read only after the guard has let the request in. */
export const JsonBody = createParamDecorator(async (_: unknown, context: ExecutionContext): Promise<Record<string, unknown>> => {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of requestOf(context)) {
    size += (part as Buffer).length;
    if (size > JSON_LIMIT) throw new AppError("validation");
    parts.push(part as Buffer);
  }
  try {
    const body: unknown = JSON.parse(Buffer.concat(parts).toString("utf8"));
    if (body && typeof body === "object" && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    // Not JSON: answered below.
  }
  throw new AppError("validation");
});

/** A field of the body as text; anything else counts as empty. */
export const text = (value: unknown): string => (typeof value === "string" ? value : "");
