import { hash } from "@node-rs/argon2";
import { getDb } from "@/db/client";
import { users } from "@/db/schema";
import { isLanguage } from "@/i18n/choose-language";
import { ageOn, dushanbeDay } from "../clock";
import { AppError } from "../errors";
import { checkRegistration, type RegistrationInput } from "./rules";

export async function register(input: RegistrationInput & { lang: string }): Promise<{ userId: number; underAge: boolean }> {
  const checked = checkRegistration(input, dushanbeDay());
  if (!checked.ok) throw new AppError("validation", checked.fields);
  const { password, ...person } = checked.value;

  // A unique index decides about a taken phone or e-mail, so two requests cannot both win.
  const [created] = await getDb()
    .insert(users)
    .values({ ...person, passwordHash: await hash(password), lang: isLanguage(input.lang) ? input.lang : "tg" })
    .onConflictDoNothing()
    .returning({ id: users.id });
  if (!created) throw new AppError("conflict", { login: "taken" });

  return { userId: created.id, underAge: ageOn(person.birthDate) < 18 };
}
