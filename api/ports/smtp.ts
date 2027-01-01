import { createTransport } from "nodemailer";
import type { Mailer } from "./mail";

const WAIT_MS = 10_000;
// "No such person" or "mailbox full". A refused sender, a limit or a closed relay is a fault of the service, and everyone must hear of it.
const BAD_ADDRESS = /^55[0-3][ -](5\.1\.[0-36]\b|5\.2\.|(?!\d\.\d|.*(relay|sender)))/i;

function transport() {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASSWORD: pass = "" } = process.env;
  const port = Number(process.env.SMTP_PORT) || 587;
  return createTransport({
    host,
    port,
    secure: port === 465,
    // A password and a recovery link travel only encrypted; a mail server on this computer needs no protection.
    requireTLS: host !== "127.0.0.1",
    auth: user ? { user, pass } : undefined,
    connectionTimeout: WAIT_MS,
    socketTimeout: WAIT_MS,
  });
}

/** Letters through any mail company: every one of them gives an SMTP address, a name and a password. */
export const smtpMail: Mailer = {
  probe: async () => void (await transport().verify()),
  async send(to, subject, text) {
    try {
      await transport().sendMail({ from: process.env.MAIL_FROM, to, subject, text });
    } catch (error) {
      // Only this address is refused: the service itself works, so others must not hear that it is down.
      const { rejected, response = "" } = error as { rejected?: string[]; response?: string };
      if (!rejected?.length || !BAD_ADDRESS.test(response)) throw error;
      console.error("The mail server refused the address of a letter.");
    }
  },
};
