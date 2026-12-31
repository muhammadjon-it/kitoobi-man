import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { darkColourOf } from "./cover-colour";


const cover = (background: string) => sharp({ create: { width: 60, height: 85, channels: 3, background } }).webp().toBuffer();
const channels = (colour: string) => [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16) / 255);

function contrastWithWhite(colour: string): number {
  const [r, g, b] = channels(colour).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05);
}

describe("the colour of a book page", () => {
  it("[015-AC5] makes a dark colour from a cover that white text can be read on", async () => {
    for (const background of ["#ffe600", "#00ff66", "#3399ff", "#d93025", "#7ac943", "#101010"]) {
      const colour = await darkColourOf(await cover(background));
      expect(colour).toMatch(/^#[0-9a-f]{6}$/);
      expect(contrastWithWhite(colour), background).toBeGreaterThanOrEqual(4.5);
    }
    // It stays the colour of the cover: a green cover gives green, a red one red.
    const [r1, g1, b1] = channels(await darkColourOf(await cover("#4caf50")));
    expect(g1).toBeGreaterThan(Math.max(r1!, b1!));
    const [r2, g2, b2] = channels(await darkColourOf(await cover("#c0392b")));
    expect(r2).toBeGreaterThan(Math.max(g2!, b2!));
  });

  it("[015-AC5] takes the green of the design when a cover is white or grey", async () => {
    expect(await darkColourOf(await cover("#ffffff"))).toBe("#0f4f3b");
    expect(await darkColourOf(await cover("#9a9a9a"))).toBe("#0f4f3b");
  });
});
