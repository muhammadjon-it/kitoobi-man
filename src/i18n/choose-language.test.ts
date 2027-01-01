import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { chooseLanguage, LANGUAGES } from "./choose-language";

const messages = path.join(__dirname, "messages");

function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([name, inner]) => keys(inner, prefix ? `${prefix}.${name}` : name));
}

describe("language", () => {
  it("[001-AC54] picks the browser language and falls back to Tajik", () => {
    expect(chooseLanguage({ acceptLanguage: "ru-RU,ru;q=0.9,en;q=0.8" })).toBe("ru");
    expect(chooseLanguage({ acceptLanguage: "de-DE,de;q=0.9,en;q=0.5" })).toBe("en");
    expect(chooseLanguage({ acceptLanguage: "tg" })).toBe("tg");
    expect(chooseLanguage({ acceptLanguage: "de-DE,fr;q=0.8" })).toBe("tg");
    expect(chooseLanguage({})).toBe("tg");
    expect(chooseLanguage({ cookie: "en", acceptLanguage: "ru" })).toBe("en");
    expect(chooseLanguage({ account: "tg", cookie: "en", acceptLanguage: "ru" })).toBe("tg");
    expect(chooseLanguage({ cookie: "xx", acceptLanguage: "ru" })).toBe("ru");
  });

  it("[003-AC91] has no English message left among the Tajik and Russian ones", () => {
    for (const file of readdirSync(path.join(messages, "tg"))) {
      const read = (language: string) => JSON.parse(readFileSync(path.join(messages, language, file), "utf8")) as Record<string, unknown>;
      for (const language of ["tg", "ru"]) {
        const latin = Object.entries(read(language)).filter(([, text]) => typeof text === "string" && /[a-z]{3}/i.test(text.replace(/\{[^}]*\}|E-mail|PDF/g, "")) && !/[а-яёӣӯқғҳҷ]/i.test(text));
        expect(latin, `${language}/${file}`).toEqual([]);
      }
    }
  });

  it("[001-AC52] has every message in Tajik, Russian and English", () => {
    const files = readdirSync(path.join(messages, "tg")).sort();
    expect(files.length).toBeGreaterThan(0);
    for (const language of LANGUAGES) expect(readdirSync(path.join(messages, language)).sort(), language).toEqual(files);
    for (const file of files) {
      const read = (language: string) => keys(JSON.parse(readFileSync(path.join(messages, language, file), "utf8"))).sort();
      for (const language of LANGUAGES) expect(read(language), `${language}/${file}`).toEqual(read("tg"));
    }
  });
});
