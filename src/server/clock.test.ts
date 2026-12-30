import { describe, expect, it } from "vitest";
import { ageOn, dushanbeDay } from "./clock";

describe("clock", () => {
  it("[001-AC23] counts the age by the Dushanbe date, also on 29 February", () => {
    // 19:00 UTC is midnight in Dushanbe (UTC+5): the new day has begun there.
    expect(dushanbeDay(new Date("2026-12-31T18:59:59Z"))).toBe("2026-12-31");
    expect(dushanbeDay(new Date("2026-12-31T19:00:00Z"))).toBe("2027-01-01");

    expect(ageOn("2010-03-15", "2026-03-14")).toBe(15);
    expect(ageOn("2010-03-15", "2026-03-15")).toBe(16);
    // Born on 29 February: in a common year the birthday counts from 1 March.
    expect(ageOn("2012-02-29", "2027-02-28")).toBe(14);
    expect(ageOn("2012-02-29", "2027-03-01")).toBe(15);
    expect(ageOn("2012-02-29", "2028-02-29")).toBe(16);
  });
});
