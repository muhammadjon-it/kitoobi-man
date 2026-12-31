import { defineConfig } from "prisma/config";
import { databaseUrl } from "./api/prisma/address";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: databaseUrl() },
});
