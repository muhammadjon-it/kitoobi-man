import { Injectable } from "@nestjs/common";
import { hash, verify } from "@node-rs/argon2";
import { isLanguage, type Language } from "@/i18n/choose-language";
import { ageOn, dushanbeDay } from "@/shared/clock";
import { AppError } from "../common/errors";
import { fromDay, PrismaService, unlessTaken } from "../prisma/prisma.service";
import { type Identifier, parseIdentifier } from "./identifiers";
import { LockoutService } from "./lockout.service";
import { checkRegistration, type RegistrationInput } from "./rules";

// Checked when there is no account, so that the answer takes as long as for a real one (001-D3).
let dummy: Promise<string> | undefined;

@Injectable()
export class AccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly lockout: LockoutService,
  ) {}

  findBy({ kind, value }: Identifier) {
    return this.prisma.user.findUnique({ where: kind === "phone" ? { phone: value } : { email: value } });
  }

  async register(input: RegistrationInput & { lang: string }): Promise<{ userId: number; underAge: boolean }> {
    const checked = checkRegistration(input, dushanbeDay());
    if (!checked.ok) throw new AppError("validation", checked.fields);
    const { password, birthDate, ...person } = checked.value;
    const data = { ...person, birthDate: fromDay(birthDate), passwordHash: await hash(password), lang: isLanguage(input.lang) ? input.lang : "tg" };
    const created = await unlessTaken(this.prisma.user.create({ data }));
    if (!created) throw new AppError("conflict", { login: "taken" });
    return { userId: created.id, underAge: ageOn(birthDate) < 18 };
  }

  async login(input: { login: string; password: string }): Promise<{ userId: number; lang: string }> {
    // A form sent without a password is not a guess, so it does not count (001-AC8).
    if (!input.password) throw await this.lockout.refusal(input.login);
    const attempt = await this.lockout.takeAttempt(input.login);
    const identifier = parseIdentifier(input.login);
    const user = identifier && (await this.findBy(identifier));
    dummy ??= hash("no-such-account");
    const right = await verify(user?.passwordHash ?? (await dummy), input.password);
    if (!user || !right) throw await attempt.wrong();
    await attempt.right();
    return { userId: user.id, lang: user.lang };
  }

  async setLanguage(userId: number, lang: Language): Promise<void> {
    await this.prisma.user.update({ where: { id: userId }, data: { lang } });
  }
}
