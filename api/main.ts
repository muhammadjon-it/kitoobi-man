import { createApp } from "./app";
import { assertProductionPorts } from "./ports/env";

assertProductionPorts();
const port = Number(process.env.API_PORT) || 4000;
// Only this computer can reach it; visitors come through the site (ADR-0013).
await (await createApp()).listen(port, "127.0.0.1");
console.log("Backend is ready");
process.send?.("ready");
