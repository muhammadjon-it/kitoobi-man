import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { smtpServer } from "../test/smtp";
import { assertProductionPorts } from "./env";
import { mailService } from "./mail";
import { resetServicesForTests, smsService } from "./sms";

const real = { NODE_ENV: "production", SITE_URL: "https://kitob.example", SMS_PROVIDER: "none", MAIL_PROVIDER: "smtp", SMTP_HOST: "mail.example", MAIL_FROM: "Китоби ман <no-reply@kitob.example>" };

describe("letters through a mail server", () => {
  let server: Awaited<ReturnType<typeof smtpServer>>;
  const use = (settings: Record<string, string>) => Object.entries(settings).forEach(([name, value]) => vi.stubEnv(name, value));

  beforeEach(async () => {
    server = await smtpServer();
    use({ MAIL_PROVIDER: "smtp", SMTP_HOST: "127.0.0.1", SMTP_PORT: String(server.port), SMTP_USER: "post", SMTP_PASSWORD: "right", MAIL_FROM: real.MAIL_FROM });
  });
  afterEach(async () => {
    vi.unstubAllEnvs();
    resetServicesForTests();
    await server.close();
  });

  it("[001-AC61] sends a letter to the mail server", async () => {
    await mailService().probe();
    expect(server.letters).toEqual([]);
    await mailService().send("ali@example.com", "Парол", "https://kitob.example/recover?token=abc");
    expect(server.letters).toHaveLength(1);
    expect(server.letters[0]!.to).toBe("ali@example.com");
    expect(server.letters[0]!.text).toContain("no-reply@kitob.example");
    expect(server.letters[0]!.text.replaceAll("=3D", "=")).toContain("https://kitob.example/recover?token=abc");
  });

  it("[001-AC66] says that the service is down when the server does not answer or the password is wrong", async () => {
    vi.stubEnv("SMTP_PASSWORD", "wrong");
    await expect(mailService().probe()).rejects.toMatchObject({ code: "service_down" });
    resetServicesForTests();
    use({ SMTP_PASSWORD: "right", SMTP_PORT: "1" });
    await expect(mailService().probe()).rejects.toMatchObject({ code: "service_down" });
  });

  it("[001-AC66] goes on for everyone when one address does not exist", async () => {
    await mailService().send("gone@nowhere.tj", "Парол", "…");
    await mailService().send("ali@example.com", "Парол", "…");
    expect(server.letters.map(({ to }) => to)).toEqual(["ali@example.com"]);
  });

  it("[001-AC64] [001-AC66] goes on for everyone when an address is written wrongly", async () => {
    await mailService().send("ali@mail..tj", "Парол", "…");
    await mailService().send("ali@example.com", "Парол", "…");
    expect(server.letters.map(({ to }) => to)).toEqual(["ali@example.com"]);
  });

  it("[001-AC66] tells a bad address from a mail company that refuses us", async () => {
    for (const answer of ["550 no such user here", "553 5.1.3 bad address", "552 5.2.2 mailbox full, over quota", "450 4.1.2 domain not found", "556 5.1.10 takes no mail"]) {
      server.refuse.with = answer;
      await expect(mailService().send("ali@example.com", "Парол", "…"), answer).resolves.toBeUndefined();
    }
    for (const answer of ["451 4.7.1 quota exceeded", "550 5.7.1 relaying denied", "550 5.1.8 sender domain not verified", "554 relay access denied", "550 sender not allowed"]) {
      server.refuse.with = answer;
      await expect(mailService().send("ali@example.com", "Парол", "…"), answer).rejects.toMatchObject({ code: "service_down" });
      resetServicesForTests();
    }
  });

  it("[001-AC66] says that codes cannot be sent while there is no SMS company", async () => {
    vi.stubEnv("SMS_PROVIDER", "none");
    await expect(smsService().probe()).rejects.toMatchObject({ code: "service_down" });
  });

  it("[001-AC61] starts in production only with a full address of the mail server", () => {
    expect(() => assertProductionPorts(real)).not.toThrow();
    expect(() => assertProductionPorts({ ...real, SMTP_HOST: undefined })).toThrow(/SMTP_HOST/);
    expect(() => assertProductionPorts({ ...real, MAIL_FROM: "" })).toThrow(/MAIL_FROM/);
    expect(() => assertProductionPorts({ ...real, MAIL_PROVIDER: "smpt" })).toThrow(/MAIL_PROVIDER/);
    expect(() => assertProductionPorts({ ...real, SMS_PROVIDER: "outbox" })).toThrow(/SMS_PROVIDER/);
  });
});
