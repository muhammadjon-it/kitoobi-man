import { describe, expect, it } from "vitest";
import { normalizeEmail, normalizePhone } from "./identifiers";
import { checkRegistration } from "./rules";


const valid = { firstName: "Фирӯза", lastName: "Каримова", login: "+992 90 123 45 67", password: "secret-pass-1", birthDate: "2001-05-20" };
const today = "2026-12-30";

describe("account rules", () => {
  it("[001-AC4] treats all spellings of one Tajik number as the same number", () => {
    const spellings = ["+992 90 123 45 67", "992901234567", "901234567", "90-123-45-67", "(90) 123 45 67", "00992901234567"];
    for (const text of spellings) expect(normalizePhone(text), text).toBe("+992901234567");
  });

  it("[001-AC2] names the wrong field for phone, e-mail, future date and short password", () => {
    expect(checkRegistration(valid, today)).toEqual({ ok: true, value: { firstName: "Фирӯза", lastName: "Каримова", phone: "+992901234567", email: null, password: "secret-pass-1", birthDate: "2001-05-20" } });
    expect(checkRegistration({ ...valid, login: "12345" }, today)).toEqual({ ok: false, fields: { login: "phone" } });
    expect(checkRegistration({ ...valid, login: "ali@" }, today)).toEqual({ ok: false, fields: { login: "email" } });
    expect(checkRegistration({ ...valid, birthDate: "2027-01-01" }, today)).toEqual({ ok: false, fields: { birthDate: "future" } });
    expect(checkRegistration({ ...valid, birthDate: "2001-02-30" }, today)).toEqual({ ok: false, fields: { birthDate: "invalid" } });
    expect(checkRegistration({ ...valid, password: "1234567" }, today)).toEqual({ ok: false, fields: { password: "short" } });
    expect(checkRegistration({ firstName: "", lastName: "", login: "", password: "", birthDate: "" }, today)).toEqual({ ok: false, fields: { firstName: "required", lastName: "required", login: "required", password: "required", birthDate: "required" } });
    expect(normalizeEmail("  Ali@Example.COM ")).toBe("ali@example.com");
  });
});
