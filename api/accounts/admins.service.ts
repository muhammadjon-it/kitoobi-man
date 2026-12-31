import { Injectable } from "@nestjs/common";
import { AppError } from "../common/errors";
import { PrismaService } from "../prisma/prisma.service";
import { AccountsService } from "./accounts.service";
import { parseIdentifier } from "./identifiers";

const view = { id: true, firstName: true, lastName: true, phone: true, email: true, role: true } as const;

@Injectable()
export class AdminsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly accounts: AccountsService,
  ) {}

  list() {
    return this.prisma.user.findMany({ where: { role: "admin" }, select: view, orderBy: [{ lastName: "asc" }, { firstName: "asc" }] });
  }

  async set(login: string, admin: boolean) {
    const identifier = parseIdentifier(login);
    const person = identifier && (await this.accounts.findBy(identifier));
    if (!person) throw new AppError("not_found");
    if (person.role === "owner") throw new AppError("conflict", { login: "owner" });
    return this.prisma.user.update({ where: { id: person.id }, data: { role: admin ? "admin" : "reader" }, select: view });
  }
}
