import { type CanActivate, type ExecutionContext, Injectable, SetMetadata } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { hasRole, type Needed } from "@/shared/roles";
import { SessionsService } from "../accounts/sessions.service";
import { readCookie, SESSION_COOKIE, siteHost } from "./cookies";
import { AppError } from "./errors";
import type { SiteRequest } from "./request";

const NEEDS = "needs";
/** Who may call a route or a whole controller: any signed-in person, an admin or the owner. */
export const Needs = (who: "user" | Needed) => SetMetadata(NEEDS, who);

/** Stands before every route: writes come only from our own pages (ADR-0003), closed routes open only for the right person. */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SiteRequest>();
    if (request.method !== "GET" && request.method !== "HEAD") assertOwnOrigin(request);
    request.user = await this.sessions.find(readCookie(request, SESSION_COOKIE));

    const needs = this.reflector.getAllAndOverride<"user" | Needed | undefined>(NEEDS, [context.getHandler(), context.getClass()]);
    if (!needs) return true;
    if (needs === "user") {
      if (!request.user) throw new AppError("auth_required");
    } else if (!hasRole(request.user, needs)) {
      throw new AppError(request.user ? "forbidden" : "auth_required", undefined, { needs });
    }
    return true;
  }
}

function assertOwnOrigin(request: Request): void {
  const { origin } = request.headers;
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== siteHost(request)) throw new AppError("forbidden");
}
