import { Controller, Get, Patch, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { isLanguage } from "@/i18n/choose-language";
import type { SessionUser } from "@/shared/roles";
import { Needs } from "../common/access.guard";
import { readCookie, SESSION_COOKIE, setSessionCookie } from "../common/cookies";
import { AppError } from "../common/errors";
import { JsonBody, Me, text } from "../common/request";
import { AccountsService } from "./accounts.service";
import { BirthDateService } from "./birth-date.service";

@Controller("api/me")
@Needs("user")
export class MeController {
  constructor(
    private readonly accounts: AccountsService,
    private readonly birthDates: BirthDateService,
  ) {}

  /** The browser asks this again and again while a page is in use, and the cookie moves forward with the session (001-AC7, ADR-0003). */
  @Get()
  async me(@Me() { firstName, lastName, phone, email, birthDate, lang, role, id }: SessionUser, @Req() request: Request, @Res({ passthrough: true }) response: Response) {
    setSessionCookie(response, readCookie(request, SESSION_COOKIE)!);
    return { firstName, lastName, phone, email, birthDate, lang, role, request: await this.birthDates.mine(id) };
  }

  /** Only the language: the birth date needs permission (001-AC70), and a role is never one's own to change. */
  @Patch()
  async change(@Me() user: SessionUser, @JsonBody() { lang }: Record<string, unknown>) {
    if (!isLanguage(lang)) throw new AppError("validation", { lang: "invalid" });
    await this.accounts.setLanguage(user.id, lang);
  }

  @Post("birth-date")
  async ask(@Me() user: SessionUser, @JsonBody() body: Record<string, unknown>) {
    await this.birthDates.ask(user, { birthDate: text(body.birthDate), reason: text(body.reason) });
  }

  @Post("birth-date/apply")
  async apply(@Me() user: SessionUser) {
    await this.birthDates.apply(user.id);
  }
}
