// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePlace } from "./use-place";

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe("sending the place", () => {
  let answers: { resolve: (response: Response) => void; reject: (error: Error) => void }[] = [];
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
  const sent = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string));
  const pages = () => sent().map(({ page }) => page);
  const good = () => Response.json({ ok: true });
  const open = (page: number, through = page) => renderHook(({ page, through }) => usePlace(1, 9, { page, through }), { initialProps: { page, through } });

  beforeEach(() => {
    vi.useFakeTimers();
    answers = [];
    fetchMock.mockReset().mockImplementation((_url, { signal }) => new Promise((resolve, reject) => {
      answers.push({ resolve, reject });
      signal?.addEventListener("abort", () => reject(new Error("aborted")));
    }));
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("[003-AC20] [003-AC7] sends the page and the last page on the screen", async () => {
    open(4, 5);
    await pass(400);
    expect(sent()).toEqual([{ version: 9, page: 4, through: 5, secondsAgo: 0.3 }]);
  });

  it("[003-AC20] sends the places one after another, so a slow one cannot overtake a newer one", async () => {
    const { rerender } = open(1);
    await pass(400);
    for (const page of [2, 3]) {
      rerender({ page, through: page });
      await pass(400);
    }
    expect(pages()).toEqual([1]);
    answers[0]!.resolve(good());
    await pass(0);
    expect(pages()).toEqual([1, 3]);
  });

  it("[003-AC20] stops the older place when the page is left, and never sends it again", async () => {
    const { rerender } = open(3);
    await pass(400);
    rerender({ page: 4, through: 4 });
    window.dispatchEvent(new Event("pagehide"));
    expect(pages()).toEqual([3, 4]);
    expect(fetchMock.mock.calls[0]![1].signal!.aborted).toBe(true);
    answers[1]!.resolve(good());
    await pass(60_000);
    expect(pages()).toEqual([3, 4]);
  });

  it("[003-AC20] [003-AC21] sends the place again after a lost connection and says how long ago it was read", async () => {
    open(6);
    await pass(300);
    answers[0]!.reject(new Error("network"));
    await pass(9_700);
    expect(pages()).toEqual([6, 6]);
    expect(sent()[1].secondsAgo).toBeCloseTo(10, 0);
    answers[1]!.resolve(good());
    await pass(60_000);
    expect(pages()).toEqual([6, 6]);
  });
});
