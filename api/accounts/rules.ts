import { normalizeEmail, normalizePhone } from "./identifiers";

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 200;

export type RegistrationInput = { firstName: string; lastName: string; login: string; password: string; birthDate: string };
export type Registration = { firstName: string; lastName: string; phone: string | null; email: string | null; password: string; birthDate: string };
export type Checked<T> = { ok: true; value: T } | { ok: false; fields: Record<string, string> };

export function passwordProblem(password: string): string | null {
  if (!password) return "required";
  if (password.length < PASSWORD_MIN) return "short";
  return password.length > PASSWORD_MAX ? "long" : null;
}

export function birthDateProblem(text: string, today: string): string | null {
  if (!text) return "required";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match || Number(match[1]) < 1900) return "invalid";
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) return "invalid";
  return text > today ? "future" : null;
}

export function checkRegistration(input: RegistrationInput, today: string): Checked<Registration> {
  const fields: Record<string, string> = {};
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  for (const [key, text] of [["firstName", firstName], ["lastName", lastName]] as const) {
    if (!text) fields[key] = "required";
    else if (text.length > 60) fields[key] = "long";
  }

  const login = input.login.trim();
  const isEmail = login.includes("@");
  const value = isEmail ? normalizeEmail(login) : normalizePhone(login);
  if (!login) fields.login = "required";
  else if (!value) fields.login = isEmail ? "email" : "phone";

  const password = passwordProblem(input.password);
  if (password) fields.password = password;
  const birthDate = birthDateProblem(input.birthDate, today);
  if (birthDate) fields.birthDate = birthDate;

  if (Object.keys(fields).length > 0) return { ok: false, fields };
  return {
    ok: true,
    value: { firstName, lastName, phone: isEmail ? null : value, email: isEmail ? value : null, password: input.password, birthDate: input.birthDate },
  };
}
