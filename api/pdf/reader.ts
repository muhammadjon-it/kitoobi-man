import { createCanvas } from "@napi-rs/canvas";
import path from "node:path";
import sharp from "sharp";

// pdf.js wants forward slashes and a slash at the end, also on Windows.
const assets = (folder: string) => `${path.resolve("node_modules/pdfjs-dist", folder).replaceAll("\\", "/")}/`;

export type Pdf = {
  pages: number;
  /** Fails when a page cannot be opened. */
  check(): Promise<void>;
  image(page: number, width: number): Promise<{ data: Buffer; width: number; height: number }>;
  /** The raw text of a page, one line per line of the page. */
  text(page: number): Promise<string>;
  close(): Promise<void>;
};

export async function openPdf(data: Uint8Array): Promise<Pdf> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = pdfjs.getDocument({
    data,
    standardFontDataUrl: assets("standard_fonts"),
    cMapUrl: assets("cmaps"),
    cMapPacked: true,
    // Scanned books keep their pages as JPEG 2000 and JBIG2; without these decoders such a page stays white.
    wasmUrl: assets("wasm"),
    iccUrl: assets("iccs"),
    verbosity: 0,
  });
  const document = await task.promise;
  return {
    pages: document.numPages,
    async check() {
      for (let n = 1; n <= document.numPages; n++) (await document.getPage(n)).cleanup();
    },
    async image(n, width) {
      const page = await document.getPage(n);
      const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
      const canvas = createCanvas(Math.round(viewport.width), Math.round(viewport.height));
      await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
      page.cleanup();
      const { data, info } = await sharp(canvas.toBuffer("image/png")).resize({ width }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      return { data, width: info.width, height: info.height };
    },
    async text(n) {
      const page = await document.getPage(n);
      const content = await page.getTextContent();
      page.cleanup();
      return content.items.map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : "") : "")).join("");
    },
    close: () => task.destroy(),
  };
}
