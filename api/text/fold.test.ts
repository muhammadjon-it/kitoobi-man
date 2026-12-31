import { describe, expect, it } from "vitest";
import { foldText } from "./fold";


describe("folding for search", () => {
  it("[001-AC11] finds Tajik letters by their plain pairs and ignores case", () => {
    expect(foldText("  ҒӢҚӮҲҶ ")).toBe("гикухч");
    expect(foldText("Забони   Тоҷикӣ")).toBe(foldText("забони точики"));
    expect(foldText("Ғуломон")).toBe("гуломон");
  });
});
