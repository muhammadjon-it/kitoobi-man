import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = {
  serverExternalPackages: ["@node-rs/argon2", "@napi-rs/canvas", "sharp", "pdfjs-dist", "pg-boss", "pg"],
  poweredByHeader: false,
  agentRules: false,
};

export default createNextIntlPlugin("./src/i18n/request.ts")(config);
