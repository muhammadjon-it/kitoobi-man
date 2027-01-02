import { Controller, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { safeNext } from "@/shared/safe-next";
import { clearSessionCookie, readCookie, SESSION_COOKIE, setLanguageCookie, setSessionCookie } from "../common/cookies";
import { JsonBody, text } from "../common/request";
import { AccountsService } from "./accounts.service";
import { RecoveryService } from "./recovery.service";
import { SessionsService } from "./sessions.service";

type Body = Record<string, unknown>;

@Controller("api/auth")
export class AuthController {
  constructor(
    private readonly accounts: AccountsService,
    private readonly recovery: RecoveryService,
    private readonly sessions: SessionsService,
  ) {}

  @Post("register")
  async register(@JsonBody() body: Body, @Res({ passthrough: true }) response: Response) {
    const lang = text(body.lang);
    const { userId, underAge } = await this.accounts.register({
      firstName: text(body.firstName),
      lastName: text(body.lastName),
      birthDate: text(body.birthDate),
      login: text(body.login),
      password: text(body.password),
      lang,
    });
    setSessionCookie(response, await this.sessions.create(userId));
    if (lang) setLanguageCookie(response, lang);
    return { underAge };
  }

  @Post("login")
  async login(@JsonBody() body: Body, @Res({ passthrough: true }) response: Response) {
    const { userId, lang } = await this.accounts.login({ login: text(body.login), password: text(body.password) });
    setSessionCookie(response, await this.sessions.create(userId));
    setLanguageCookie(response, lang);
    return { next: safeNext(body.next) };
  }

  /** A plain form posts here, so the answer sends the browser to the front page. */
  @Post("logout")
  async logout(@Req() request: Request, @Res() response: Response) {
    await this.sessions.end(readCookie(request, SESSION_COOKIE));
    clearSessionCookie(response);
    response.status(303).setHeader("location", "/").end();
  }

  @Post("recover")
  recover(@JsonBody() body: Body, @Req() request: Request) {
    return this.recovery.request(text(body.login), readCookie(request, "lang"), text(body.next));
  }

  @Post("recover/confirm")
  async confirm(@JsonBody() body: Body, @Res({ passthrough: true }) response: Response) {
    const { userId } = await this.recovery.confirm({ login: text(body.login), code: text(body.code), token: text(body.token), password: text(body.password) });
    setSessionCookie(response, await this.sessions.create(userId));
  }
}
