import sharp from "sharp";
import { fileStore } from "../files/file-store";

/** The green of design v5, for a cover without a colour of its own. */
const PLAIN = "#0f4f3b";
const HUES = 12;

type Rgb = [number, number, number];

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: Rgb) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

function hue([r, g, b]: Rgb): number {
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  if (range === 0) return 0;
  const sixth = max === r ? (g - b) / range : max === g ? 2 + (b - r) / range : 4 + (r - g) / range;
  return ((sixth + 6) % 6) / 6;
}

/** The most common strong colour of a picture, darkened until white text on it is easy to read. */
export async function darkColourOf(picture: Buffer): Promise<string> {
  const pixels = await sharp(picture).resize(24, 34, { fit: "fill" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
  const groups = Array.from({ length: HUES }, () => ({ weight: 0, sum: [0, 0, 0] as Rgb }));
  for (let at = 0; at < pixels.length; at += 3) {
    const rgb: Rgb = [pixels[at]! / 255, pixels[at + 1]! / 255, pixels[at + 2]! / 255];
    const strength = Math.max(...rgb) - Math.min(...rgb);
    if (strength < 0.12) continue;
    // A strong colour counts for more than a pale sky or sand, and the top, where the title stands, for more than the picture.
    const weight = strength ** 2 * (at < pixels.length / 4 ? 4 : 1);
    const group = groups[Math.floor(hue(rgb) * HUES) % HUES]!;
    group.weight += weight;
    rgb.forEach((c, i) => (group.sum[i]! += c * weight));
  }
  const top = groups.reduce((best, group) => (group.weight > best.weight ? group : best));
  // A few coloured letters on a white page are not the colour of the book.
  if (top.weight < (pixels.length / 3) * 0.01) return PLAIN;

  let colour = top.sum.map((c) => c / top.weight) as Rgb;
  const grey = Math.min(...colour) * 0.5;
  colour = colour.map((c) => c - grey) as Rgb;
  while (luminance(colour) > 0.1) colour = colour.map((c) => c * 0.94) as Rgb;
  return `#${colour.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("")}`;
}

// A stored cover never changes: a new version of a book gets a new key.
const known = new Map<string, string>();

export async function coverColour(coverKey: string): Promise<string> {
  const before = known.get(coverKey);
  if (before) return before;
  try {
    const colour = await darkColourOf(await readAll(coverKey));
    if (known.size > 5000) known.clear();
    known.set(coverKey, colour);
    return colour;
  } catch {
    // The page of a book must open even when its cover cannot be read.
    return PLAIN;
  }
}

async function readAll(key: string): Promise<Buffer> {
  const parts: Buffer[] = [];
  for await (const part of fileStore().openRead(key)) parts.push(part as Buffer);
  return Buffer.concat(parts);
}
