import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChapterFinder } from "./catalog/chapter-finder.service";
import { PageMaker } from "./catalog/page-maker.service";
import { service, useApp } from "./test/app";
import { startWork } from "./work";

describe("the worker", () => {
  useApp();
  beforeEach(() => void vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] }));
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("[003-AC33] looks for pages that are missing when it starts and every hour, and does each kind of work", async () => {
    const catchUp = vi.spyOn(service(PageMaker), "catchUp").mockResolvedValue();
    const make = vi.spyOn(service(PageMaker), "make").mockResolvedValue();
    const find = vi.spyOn(service(ChapterFinder), "find").mockResolvedValue();
    const handlers = new Map<string, (jobs: { data: { versionId: number } }[]) => Promise<void>>();
    await startWork({ get: service }, { work: async (name, handler) => void handlers.set(name, handler) });

    expect(catchUp).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
    expect(catchUp).toHaveBeenCalledTimes(2);

    await handlers.get("book.preparePages")!([{ data: { versionId: 7 } }]);
    await handlers.get("book.findChapters")!([{ data: { versionId: 8 } }]);
    expect(make).toHaveBeenCalledWith(7);
    expect(find).toHaveBeenCalledWith(8);
  });
});
