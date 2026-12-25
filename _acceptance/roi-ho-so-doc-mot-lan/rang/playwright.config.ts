import { defineConfig, devices } from "@playwright/test";

// The bench needs no server: its page is written by the test.
export default defineConfig({
  testDir: ".",
  testMatch: "*.pw.ts",
  outputDir: "../../../.acceptance-runs/roi-ho-so-doc-mot-lan/ket-qua",
  workers: 1,
  retries: 0,
  use: { ...devices["Desktop Chrome"] },
});
