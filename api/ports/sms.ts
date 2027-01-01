import { guarded, resetBreakers } from "./breaker";
import { provider } from "./env";
import { putInOutbox } from "./outbox";

export interface SmsSender {
  /** Fails when the service cannot be reached; sends nothing. */
  probe(): Promise<void>;
  send(to: string, text: string): Promise<void>;
}

const outboxSms: SmsSender = {
  probe: async () => {},
  send: (to, text) => putInOutbox({ kind: "sms", to, text }),
};

const refuse = () => Promise.reject(new Error("There is no SMS company yet"));
const noSms: SmsSender = { probe: refuse, send: refuse };

let replacement: SmsSender | null = null;

function adapter(): SmsSender {
  if (replacement) return replacement;
  return provider("SMS_PROVIDER") === "none" ? noSms : outboxSms;
}

export function smsService(): SmsSender {
  return {
    probe: () => guarded("sms", () => adapter().probe()),
    send: (to, text) => guarded("sms", () => adapter().send(to, text)),
  };
}

export function setSmsForTests(sender: SmsSender | null): void {
  replacement = sender;
}

export function resetServicesForTests(): void {
  replacement = null;
  resetBreakers();
}
