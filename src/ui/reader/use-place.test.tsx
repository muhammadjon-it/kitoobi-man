// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { usePlace } from "./use-place";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("[003-AC20] sends the places one after another, so a slow one cannot overtake a newer one", async () => {
  vi.useFakeTimers();
  const answers: ((response: Response) => void)[] = [];
  const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() => new Promise<Response>((resolve) => answers.push(resolve)));
  vi.stubGlobal("fetch", fetchMock);
  const sent = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string).page);

  const { rerender } = renderHook(({ page }) => usePlace(1, 1, { page, through: page }), { initialProps: { page: 1 } });
  await vi.advanceTimersByTimeAsync(400);
  for (const page of [2, 3]) {
    rerender({ page });
    await vi.advanceTimersByTimeAsync(400);
  }
  expect(sent()).toEqual([1]);
  answers[0]!(Response.json({ ok: true }));
  await vi.advanceTimersByTimeAsync(0);
  expect(sent()).toEqual([1, 3]);

  // Closing the page does not wait for an answer.
  rerender({ page: 4 });
  window.dispatchEvent(new Event("pagehide"));
  expect(sent()).toEqual([1, 3, 4]);
});
