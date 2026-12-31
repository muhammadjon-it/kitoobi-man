const PLAIN: Record<string, string> = { ғ: "г", ӣ: "и", қ: "к", ӯ: "у", ҳ: "х", ҷ: "ч" };

/** The form both the stored text and the question are compared in (D7). */
export function foldText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[ғӣқӯҳҷ]/g, (letter) => PLAIN[letter]!)
    .replace(/\s+/g, " ")
    .trim();
}
