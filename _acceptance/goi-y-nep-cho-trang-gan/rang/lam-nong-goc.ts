// The warm-up of the repository's browser config (tests/e2e/lam-nong.ts) reads the app's routes from the folder of the
// config file. This record's config lives in rang/, so the warm-up is handed the repository's own config path.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { FullConfig } from "@playwright/test";

import lamNong from "../../../tests/e2e/lam-nong";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

export default async function lamNongGoc(config: FullConfig): Promise<void> {
  await lamNong({ ...config, configFile: join(ROOT, "playwright.config.ts") });
}
