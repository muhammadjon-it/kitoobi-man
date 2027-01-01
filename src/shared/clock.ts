// The only source of time (ADR-0009). Days are Dushanbe days; dates are "YYYY-MM-DD" strings.
let fixed: Date | null = null;

export function now(): Date {
  return fixed ? new Date(fixed) : new Date();
}

/** Tests only: freeze the clock, or pass null to let it run again. */
export function setNowForTests(value: Date | string | null): void {
  fixed = value === null ? null : new Date(value);
}

const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Dushanbe",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function dushanbeDay(date: Date = now()): string {
  return dayFormat.format(date);
}

/** Full years on `day`. Someone born on 29 February gets the new age on 1 March of a common year. */
export function ageOn(birthDate: string, day: string = dushanbeDay()): number {
  const years = Number(day.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return day.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

/** The day a person reaches this age; the other side of `ageOn`. */
export function turnsOn(birthDate: string, age: number): string {
  const [year, month, day] = birthDate.split("-").map(Number) as [number, number, number];
  // 29 February becomes 1 March in a common year.
  return new Date(Date.UTC(year + age, month - 1, day)).toISOString().slice(0, 10);
}
