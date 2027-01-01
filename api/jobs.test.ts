import { afterAll, describe, expect, it } from "vitest";
import { boss, jobQueue, type Job } from "./jobs";
import { useApp } from "./test/app";

const draw = (versionId: number, later = false): Job => ({ name: "book.preparePages", data: { versionId }, later });

describe("the queue", () => {
  useApp();
  afterAll(async () => (await boss()).stop({ graceful: false }));

  it("[003-AC33] draws a new book before the old ones that wait, and each book once", async () => {
    for (const job of [draw(1, true), draw(2, true), draw(2, true), draw(3)]) await jobQueue().send(job);
    const order: number[] = [];
    for (let next; (next = (await (await boss()).fetch<Job["data"]>("book.preparePages"))[0]); ) order.push(next.data.versionId);
    expect(order).toEqual([3, 1, 2]);
  });
});
