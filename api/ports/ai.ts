import { claudeFindChapters } from "../ai/claude";

export type FoundChapter = { title: string; startPage: number };
export interface Ai {
  /** `pages[0]` is the text of page 1. */
  findChapters(pages: string[]): Promise<FoundChapter[]>;
}

const claude: Ai = { findChapters: claudeFindChapters };
// For the screen tests, which must not call a paid service.
const off: Ai = { findChapters: async () => [] };

let replacement: Ai | null = null;
export function ai(): Ai {
  return replacement ?? (process.env.AI_PROVIDER === "off" ? off : claude);
}
export function setAiForTests(next: Ai | null): void {
  replacement = next;
}
