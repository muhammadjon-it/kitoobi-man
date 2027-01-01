// @vitest-environment jsdom
import { QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { newClient, queries } from "@/data/queries";
import common from "@/i18n/messages/en/common.json";
import reader from "@/i18n/messages/en/reader.json";
import { Reader } from "./reader";

const reading = (page: number) => ({ book: { id: 1, title: "Ёдгор" }, version: 9, pages: 8, chapters: [], place: { page, updated: false } });

describe("opening a book", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("[003-AC20] asks for the place again, even when an older answer is still in the memory of the browser", async () => {
    const sent: number[] = [];
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    Element.prototype.scrollTo = () => {};
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.endsWith("/position")) sent.push(JSON.parse(init!.body as string).page);
      if (url.endsWith("/read")) return Response.json({ ok: true, data: reading(4) });
      return Response.json({ ok: true });
    });
    const client = newClient();
    client.setQueryData(queries.reading("1").queryKey, reading(1) as never);

    render(
      <StrictMode>
        <NextIntlClientProvider locale="en" timeZone="Asia/Dushanbe" messages={{ common, reader }}>
          <QueryClientProvider client={client}>
            <Reader id="1" title="Ёдгор" />
          </QueryClientProvider>
        </NextIntlClientProvider>
      </StrictMode>,
    );
    expect(await screen.findByText("Page 4 of 8")).toBeTruthy();
    await vi.waitFor(() => expect(sent).toContain(4));
    expect(sent).not.toContain(1);
  });
});
