import { Controller, Get, Post } from "@nestjs/common";
import type { SessionUser } from "@/shared/roles";
import { Needs } from "../common/access.guard";
import { JsonBody, Me, text } from "../common/request";
import { AdminsService } from "./admins.service";
import { BirthDateService } from "./birth-date.service";

@Controller("api")
export class AdminsController {
  constructor(
    private readonly admins: AdminsService,
    private readonly birthDates: BirthDateService,
  ) {}

  @Get("owner/admins")
  @Needs("owner")
  async list() {
    return { admins: await this.admins.list() };
  }

  @Post("owner/admins")
  @Needs("owner")
  set(@JsonBody() body: Record<string, unknown>) {
    return this.admins.set(text(body.login), body.admin === true);
  }

  @Get("admin/birth-requests")
  @Needs("admin")
  async waiting() {
    return { requests: await this.birthDates.waiting() };
  }

  @Post("admin/birth-requests")
  @Needs("admin")
  async decide(@Me() admin: SessionUser, @JsonBody() body: Record<string, unknown>) {
    await this.birthDates.decide(admin.id, { id: Number(body.id), approve: body.approve === true, answer: text(body.answer) });
  }
}
