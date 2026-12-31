import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    // Tests failed falsely on the 5 s default while several lanes ran side by side; this ceiling only catches a hung test.
    testTimeout: 20_000,
    // Every run gets its own temporary folder, removed when the run ends (tests/support/temp-root.ts).
    globalSetup: ["tests/support/temp-root.ts"],
    // .acceptance-runs/ and .claude/worktrees/ are not part of the repository (run folders and nested worktrees).
    exclude: [
      "tests/e2e/**",
      "tests/e2e-db/**",
      "tests/e2e-ban-dung/**",
      "tests/db/**",
      "**/node_modules/**",
      ".next/**",
      ".acceptance-runs/**",
      ".claude/worktrees/**",
    ],
    coverage: {
      enabled: true,
      provider: "v8",
      // One folder per run: two test runs in the same checkout (a gate round runs the suite and the
      // test evals side by side) otherwise fight over one report folder and the second run aborts.
      reportsDirectory: `coverage/run-${process.pid}`,
      include: ["src/**"],
      // Entry points, generated code, vendor components and screens are covered by other means.
      exclude: [
        "src/generated/**",
        "src/**/*.d.ts",
        "src/app/**",
        "src/components/ui/**",
        "src/components/reui/**",
        "src/components/templates/**",
        "src/hooks/**",
        "src/lib/utils.ts",
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80,
      },
    },
  },
});
