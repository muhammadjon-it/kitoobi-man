import { databaseUrl } from "./address";
import { ensureDatabase } from "./ensure";

await ensureDatabase(databaseUrl());
console.log("Database is up to date.");
