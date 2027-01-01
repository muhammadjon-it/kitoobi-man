import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setNowForTests } from "@/shared/clock";
import { assertProductionPorts } from "./env";
import { readOutbox } from "./outbox";
import { OutboxController } from "./outbox.controller";
import { resetServicesForTests, setSmsForTests, smsService } from "./sms";


describe("outside services", () => {
  afterEach(() => {
    setNowForTests(null);
    resetServicesForTests();
    vi.unstubAllEnvs();
  });

  it("[001-AC66] reports a failed service to everyone, lets the person retry and does not count the try", async () => {
    setNowForTests("2026-12-30T10:00:00Z");
    const send = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValue(undefined);
    setSmsForTests({ probe: async () => {}, send });

    await expect(smsService().send("+992901234567", "1")).rejects.toMatchObject({ code: "service_down" });
    // For a minute everyone gets the same answer, also the check made for an unknown number.
    await expect(smsService().probe()).rejects.toMatchObject({ code: "service_down" });
    await expect(smsService().send("+992907654321", "2")).rejects.toMatchObject({ code: "service_down" });
    expect(send).toHaveBeenCalledTimes(1);

    setNowForTests("2026-12-30T10:01:01Z");
    await smsService().probe();
    await smsService().send("+992901234567", "3");
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("writes messages of the local stand-in to the outbox", async () => {
    vi.stubEnv("OUTBOX_DIR", mkdtempSync(path.join(tmpdir(), "outbox-")));
    await smsService().send("+992901234567", "Рамз: 123456");
    expect(await readOutbox()).toMatchObject([{ kind: "sms", to: "+992901234567", text: "Рамз: 123456" }]);
  });

  it("refuses to start in production with a stand-in", () => {
    expect(() => assertProductionPorts({ NODE_ENV: "production" })).toThrow(/SMS_PROVIDER/);
    expect(() => assertProductionPorts({ NODE_ENV: "development" })).not.toThrow();
  });

  it("[001-AC60] [001-AC61] refuses to start with a stand-in and hides its messages when nobody said that this is a developer's computer", async () => {
    for (const NODE_ENV of [undefined, "", "prod"]) expect(() => assertProductionPorts({ NODE_ENV })).toThrow(/SMS_PROVIDER/);

    const real = { NODE_ENV: "production", SMS_PROVIDER: "none", MAIL_PROVIDER: "smtp", SMTP_HOST: "mail.example", MAIL_FROM: "post@kitob.example", SITE_URL: "https://kitob.example" };
    expect(() => assertProductionPorts(real)).not.toThrow();
    // The stand-in of AI finds nothing, and a link to "localhost" in a letter opens nothing.
    expect(() => assertProductionPorts({ ...real, AI_PROVIDER: "off" })).toThrow(/AI_PROVIDER/);
    expect(() => assertProductionPorts({ ...real, SITE_URL: undefined })).toThrow(/SITE_URL/);

    for (const kind of ["", "production"]) {
      vi.stubEnv("NODE_ENV", kind);
      await expect(new OutboxController().list()).rejects.toMatchObject({ code: "not_found" });
    }
  });
});
