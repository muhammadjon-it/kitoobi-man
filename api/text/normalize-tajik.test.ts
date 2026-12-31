import { describe, expect, it } from "vitest";
import { makePdf } from "../test/make-pdf";
import { openPdf } from "../pdf/reader";
import { pageTexts } from "../pdf/text";
import { normalizeTajik } from "./normalize-tajik";


describe("old Tajik encoding", () => {
  it("[001-AC34] converts the old letters to Unicode", () => {
    expect(normalizeTajik("Љумњурии Тољикистон: ќалам, ўрдак, ѓоз, китобї")).toEqual({
      text: "Ҷумҳурии Тоҷикистон: қалам, ӯрдак, ғоз, китобӣ",
      wasLegacy: true,
    });
    expect(normalizeTajik("ЉЊЇЌЎЃ").text).toBe("ҶҲӢҚӮҒ");
  });

  it("[001-AC34] leaves right text as it is", () => {
    const right = "Забони тоҷикӣ, Русский язык, English";
    expect(normalizeTajik(right)).toEqual({ text: right, wasLegacy: false });
  });

  it("[001-AC34] reads the text of every page of a book in the old encoding", async () => {
    const pdf = await openPdf(new Uint8Array(makePdf(["Боби 1. Ќалам\nсањифаи аввал", "Боби 2. Ѓоз"])));
    try {
      expect(await pageTexts(pdf)).toEqual(["Боби 1. Қалам\nсаҳифаи аввал", "Боби 2. Ғоз"]);
    } finally {
      await pdf.close();
    }
  });
});
