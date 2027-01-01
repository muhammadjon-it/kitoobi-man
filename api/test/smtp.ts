import { createServer, type Socket } from "node:net";
import type { AddressInfo } from "node:net";

/** A mail server for tests, on this computer only. It refuses addresses at "nowhere.tj"; `refuse.with` refuses every address. */
export async function smtpServer() {
  const refuse = { with: "" };
  const letters: { to: string; text: string }[] = [];
  const sockets = new Set<Socket>();
  const server = createServer((socket) => {
    sockets.add(socket);
    let to = "";
    let text: string | null = null;
    let rest = "";
    const say = (line: string) => void socket.write(`${line}\r\n`);
    const answer = (line: string) => {
      if (text !== null) {
        if (line !== ".") return void (text += `${line}\n`);
        letters.push({ to, text });
        text = null;
        return say("250 taken");
      }
      const command = line.slice(0, 4).toUpperCase();
      if (command === "EHLO") return say("250-test\r\n250 AUTH PLAIN");
      if (command === "AUTH") return say(line.endsWith(Buffer.from("\0post\0right").toString("base64")) ? "235 welcome" : "535 wrong password");
      if (command === "RCPT") {
        to = /<(.*)>/.exec(line)![1]!;
        return say(refuse.with || (to.endsWith("@nowhere.tj") ? "550 5.1.1 no such person" : "250 ok"));
      }
      if (command === "DATA") {
        text = "";
        return say("354 go on");
      }
      if (command === "QUIT") return void socket.end("221 bye\r\n");
      say("250 ok");
    };
    socket.on("error", () => {});
    socket.on("data", (chunk) => {
      const lines = (rest + chunk.toString("utf8")).split("\r\n");
      rest = lines.pop()!;
      lines.forEach(answer);
    });
    say("220 test");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    port: (server.address() as AddressInfo).port,
    letters,
    refuse,
    close: () => {
      for (const socket of sockets) socket.destroy();
      return new Promise((resolve) => server.close(resolve));
    },
  };
}
