import type { Request, Response } from "express";

export const SESSION_COOKIE = "sid";
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

export function readCookie(request: Request, name: string): string | null {
  for (const part of (request.headers.cookie ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/** The address the visitor sees; the site passes requests on to this server (ADR-0013). */
export const siteHost = (request: Request): string => String(request.headers["x-forwarded-host"] ?? request.headers.host ?? "");

const onThisComputer = (request: Request) => /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(siteHost(request));
const session = (request: Request) => ({ path: "/", httpOnly: true, sameSite: "lax", secure: !onThisComputer(request) }) as const;

export const setSessionCookie = (response: Response, token: string): void => void response.cookie(SESSION_COOKIE, token, { ...session(response.req), maxAge: YEAR_MS });
export const clearSessionCookie = (response: Response): void => void response.cookie(SESSION_COOKIE, "", { ...session(response.req), maxAge: 0 });
export const setLanguageCookie = (response: Response, language: string): void => void response.cookie("lang", language, { path: "/", sameSite: "lax", maxAge: YEAR_MS });
