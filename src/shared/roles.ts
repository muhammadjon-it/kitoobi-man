import type { Language } from "@/i18n/choose-language";

export type Role = "reader" | "admin" | "owner";
export type Needed = "owner" | "admin";

/** The signed-in person as the server knows them; the password never leaves the accounts service. */
export type SessionUser = {
  id: number;
  role: Role;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
  birthDate: string;
  lang: Language;
};

/** The owner can do everything an admin can; an admin cannot do the owner's work (001-AC50). */
export function hasRole(user: { role: Role } | null, needed: Needed): boolean {
  if (!user) return false;
  return needed === "admin" ? user.role !== "reader" : user.role === "owner";
}
