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

  /** Opens the book while page 1 is still in the memory; `answer` is what the server says now. */
  function open(answer: unknown): number[] {
    const sent: number[] = [];
    vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
    Element.prototype.scrollTo = () => {};
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (url.endsWith("/position")) sent.push(JSON.parse(init!.body as string).page);
      return Response.json(url.endsWith("/read") ? answer : { ok: true });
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
    return sent;
  }

  it("[003-AC20] asks for the place again, even when an older answer is still in the memory of the browser", async () => {
    const sent = open({ ok: true, data: reading(4) });
    expect(await screen.findByText("Page 4 of 8")).toBeTruthy();
    await vi.waitFor(() => expect(sent).toContain(4));
    expect(sent).not.toContain(1);
  });

  it("[003-AC20] [003-AC90] offers a retry instead of the older place when the server does not answer", async () => {
    const sent = open({ ok: false, error: { code: "service_down" } });
    expect(await screen.findByRole("button", { name: "Try again" })).toBeTruthy();
    expect(screen.queryByText("Page 1 of 8")).toBeNull();
    expect(sent).toEqual([]);
  });
});
