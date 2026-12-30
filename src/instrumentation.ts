import { assertProductionPorts } from "@/server/ports/env";

export function register() {
  assertProductionPorts();
}
