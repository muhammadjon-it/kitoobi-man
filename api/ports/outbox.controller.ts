import { Controller, Get } from "@nestjs/common";
import { AppError } from "../common/errors";
import { onDevelopersComputer } from "./env";
import { readOutbox } from "./outbox";

/** Messages of the local SMS and mail stand-ins (ADR-0007): never in production. */
@Controller("api/dev/outbox")
export class OutboxController {
  @Get()
  async list() {
    if (!onDevelopersComputer()) throw new AppError("not_found");
    return { messages: await readOutbox() };
  }
}
