import { Injectable } from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import type { Language } from "@/i18n/choose-language";
import { now } from "@/shared/clock";
import type { Role, SessionUser } from "@/shared/roles";
import type { User } from "../prisma/generated/client";
import { PrismaService, toDay } from "../prisma/prisma.service";

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const inAYear = () => new Date(now().getTime() + YEAR_MS);

const withoutPassword = ({ id, role, firstName, lastName, phone, email, birthDate, lang }: User): SessionUser => ({
  id, role: role as Role, firstName, lastName, phone, email, birthDate: toDay(birthDate), lang: lang as Language,
});

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number): Promise<string> {
    const token = randomBytes(32).toString("base64url");
    await this.prisma.session.create({ data: { userId, tokenHash: hashToken(token), expiresAt: inAYear() } });
    return token;
  }

  /** The signed-in person, or null. A session in use slides forward by a year (ADR-0003). */
  async find(token: string | null | undefined): Promise<SessionUser | null> {
    if (!token) return null;
    const tokenHash = hashToken(token);
    const session = await this.prisma.session.findFirst({ where: { tokenHash, expiresAt: { gt: now() } }, include: { user: true } });
    if (!session) return null;
    if (inAYear().getTime() - session.expiresAt.getTime() > DAY_MS) {
      await this.prisma.session.updateMany({ where: { tokenHash }, data: { expiresAt: inAYear() } });
    }
    return withoutPassword(session.user);
  }

  async end(token: string | null): Promise<void> {
    if (token) await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
}
