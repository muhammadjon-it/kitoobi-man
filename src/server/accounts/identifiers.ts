import { parsePhoneNumberFromString } from "libphonenumber-js";

/** International form of a phone number, Tajikistan by default (D2); null when it cannot be one. */
export function normalizePhone(text: string): string | null {
  let compact = text.replace(/[\s()\-.]/g, "");
  if (compact.startsWith("00")) compact = `+${compact.slice(2)}`;
  else if (/^992\d{9}$/.test(compact)) compact = `+${compact}`;
  if (!/^\+?\d{7,15}$/.test(compact)) return null;
  const parsed = parsePhoneNumberFromString(compact, "TJ");
  return parsed?.isPossible() ? parsed.number : null;
}

export function normalizeEmail(text: string): string | null {
  const email = text.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

export type Identifier = { kind: "phone" | "email"; value: string };

/** What a person typed into the one sign-in field. */
export function parseIdentifier(text: string): Identifier | null {
  const kind = text.includes("@") ? "email" : "phone";
  const value = kind === "email" ? normalizeEmail(text) : normalizePhone(text);
  return value ? { kind, value } : null;
}
