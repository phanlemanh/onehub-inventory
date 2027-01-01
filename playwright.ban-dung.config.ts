// The browser tests that only a production build can answer (record trang-cu-khong-ghi-nham), on this lane's Postgres:
//   make e2e-ban-dung DB_LANE=n DB_PORT=5563
// `next dev` keeps other timings and other caches than what people use, so these run on `next build` and `next start`. The
// rest is the configuration of the other browser tests with a database. CI does not run them.
import { randomBytes } from "node:crypto";

import type { PlaywrightTestConfig } from "@playwright/test";

import base, { APP_DB_URL } from "./playwright.db.config";

const PORT = process.env["E2E_DB_PORT"]!;
/** Signs the sessions and the login codes of this run only: the server and the tests share it, and nothing prints it. */
process.env["E2E_BUILD_SECRET"] ??= randomBytes(24).toString("hex");
const WIDTHS = ["360", "414", "1024", "1440"];

const config: PlaywrightTestConfig = {
  ...base,
  testDir: "tests/e2e-ban-dung",
  projects: base.projects!.filter((p) => WIDTHS.includes(p.name!)),
  webServer: {
    command: `node node_modules/next/dist/bin/next start -p ${PORT} -H 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/login`,
    reuseExistingServer: false,
    timeout: 90_000,
    // Made up, and well formed: a production build refuses to start without them. No test here sends a mail.
    env: {
      NODE_ENV: "production",
      APP_ENV: "staging",
      // Keeps Next.js from reading this machine's own .env files.
      __NEXT_PROCESSED_ENV: "true",
      DATABASE_URL: APP_DB_URL,
      AUTH_SECRET: process.env["E2E_BUILD_SECRET"]!,
      RESEND_API_KEY: "made-up",
      MAIL_FROM: "OneHub <khong-tra-loi@thu.inventory.onehub.center>",
      APP_URL: "https://example.test",
    },
  },
};

export default config;
