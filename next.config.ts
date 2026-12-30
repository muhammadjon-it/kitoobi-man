import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: ["@node-rs/argon2", "@napi-rs/canvas", "sharp", "pdfjs-dist", "pg-boss", "pg"],
  poweredByHeader: false,
  agentRules: false,
};

export default config;
