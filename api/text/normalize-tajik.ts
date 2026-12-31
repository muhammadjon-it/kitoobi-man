// Old Tajik fonts put the six Tajik letters on the codes of letters Tajik never uses (ADR-0005).
const LEGACY: Record<string, string> = { љ: "ҷ", њ: "ҳ", ї: "ӣ", ќ: "қ", ў: "ӯ", ѓ: "ғ", Љ: "Ҷ", Њ: "Ҳ", Ї: "Ӣ", Ќ: "Қ", Ў: "Ӯ", Ѓ: "Ғ" };
const MARKERS = /[љњїќўѓЉЊЇЌЎЃ]/g;

export function normalizeTajik(text: string): { text: string; wasLegacy: boolean } {
  const composed = text.normalize("NFC");
  const fixed = composed.replace(MARKERS, (letter) => LEGACY[letter]!);
  return { text: fixed, wasLegacy: fixed !== composed };
}
