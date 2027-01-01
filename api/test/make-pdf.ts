// Tiny generated PDFs for tests. Any Unicode text works: each letter gets its own code and a ToUnicode map.
export function makePdf(pages: string[], options: { padMb?: number; paint?: string | string[]; scan?: boolean } = {}): Buffer {
  const letters = [...new Set(pages.join("").replace(/\n/g, ""))];
  if (letters.length > 220) throw new Error("Too many different letters for a fixture");
  const code = new Map(letters.map((letter, index) => [letter, (index + 33).toString(16).padStart(2, "0")]));
  const hex = (value: number) => value.toString(16).padStart(4, "0");

  const objects: (string | Buffer)[] = [];
  const add = (body: string | Buffer) => objects.push(body);
  const stream = (content: Buffer | string) => {
    const bytes = Buffer.from(content);
    return Buffer.concat([Buffer.from(`<< /Length ${bytes.length} >>\nstream\n`), bytes, Buffer.from("\nendstream")]);
  };

  const cmap = [
    "/CIDInit /ProcSet findresource begin 12 dict begin begincmap",
    "/CMapName /Fixture def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange",
    ...letters.map((letter) => `1 beginbfchar <${code.get(letter)}> <${hex(letter.codePointAt(0)!)}> endbfchar`),
    "endcmap CMapName currentdict /CMap defineresource pop end end",
  ].join("\n");

  add("<< /Type /Catalog /Pages 2 0 R >>");
  add(`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}] >>`);
  add(stream(cmap));
  add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 33 /LastChar 255 /Widths [${Array(223).fill(500).join(" ")}] /ToUnicode 3 0 R >>`);
  pages.forEach((text, index) => {
    const lines = text.split("\n").map((line, row) => `BT /F1 14 Tf 40 ${780 - row * 22} Td <${[...line].map((letter) => code.get(letter)).join("")}> Tj ET`);
    add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents ${6 + index * 2} 0 R >>`);
    // `paint` fills the first page, so its cover has a colour: "0.8 0.1 0.1". A list fills page after page.
    const colour = [options.paint].flat()[index];
    const paint = colour ? [`${colour} rg 0 0 595 842 re f 0 g`] : [];
    add(stream([...paint, ...lines].join("\n")));
  });
  if (options.scan) {
    // A scanned page is one JBIG2 picture. This one has no marks, only the "page is black" bit.
    const black = Buffer.from("0000000030000100000013" + "0000000800000008" + "0000000000000000" + "040000", "hex");
    const picture = "<< /Type /XObject /Subtype /Image /Width 8 /Height 8 /BitsPerComponent 1 /ColorSpace /DeviceGray /Filter /JBIG2Decode";
    add(Buffer.concat([Buffer.from(`${picture} /Length ${black.length} >>\nstream\n`), black, Buffer.from("\nendstream")]));
    const scan = objects.length;
    pages.forEach((_, index) => {
      objects[4 + index * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /S ${scan} 0 R >> >> /Contents ${6 + index * 2} 0 R >>`;
      objects[5 + index * 2] = stream("q 595 0 0 842 0 0 cm /S Do Q");
    });
  }
  if (options.padMb) add(stream(Buffer.alloc(options.padMb * 1024 * 1024, 0x20)));

  const parts: Buffer[] = [Buffer.from("%PDF-1.7\n")];
  let length = parts[0]!.length;
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    const part = Buffer.concat([Buffer.from(`${index + 1} 0 obj\n`), Buffer.from(body), Buffer.from("\nendobj\n")]);
    offsets.push(length);
    parts.push(part);
    length += part.length;
  });
  const xref = offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  parts.push(Buffer.from(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xref}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${length}\n%%EOF\n`));
  return Buffer.concat(parts);
}
