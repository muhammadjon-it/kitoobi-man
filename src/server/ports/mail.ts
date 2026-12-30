import { guarded } from "./breaker";
import { provider } from "./env";
import { putInOutbox } from "./outbox";

export interface Mailer {
  probe(): Promise<void>;
  send(to: string, subject: string, text: string): Promise<void>;
}

const outboxMail: Mailer = {
  probe: async () => {},
  send: (to, subject, text) => putInOutbox({ kind: "mail", to, subject, text }),
};

let replacement: Mailer | null = null;

function adapter(): Mailer {
  if (replacement) return replacement;
  const name = provider("MAIL_PROVIDER");
  if (name !== "outbox") throw new Error(`No mail adapter named ${name}`);
  return outboxMail;
}

export function mailService(): Mailer {
  return {
    probe: () => guarded("mail", () => adapter().probe()),
    send: (to, subject, text) => guarded("mail", () => adapter().send(to, subject, text)),
  };
}

export function setMailForTests(mailer: Mailer | null): void {
  replacement = mailer;
}
