import { fileURLToPath } from "node:url";

import { mergeConfig } from "vitest/config";

import base from "../../../vitest.config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
export default mergeConfig(base, {
  root: here("../../.."),
  test: { setupFiles: [here("./stall-setup.ts")], coverage: { enabled: false } },
});
