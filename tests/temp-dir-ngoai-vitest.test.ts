// tempDir() loaded by a process that is not a vitest worker but inherits VITEST from one — the way
// tools/e2e_templates/e2e-templates.test.ts runs `playwright --list` — must load and still clean up on exit.
// Before this test, tests/support/temp-dir.ts hooked afterAll on VITEST alone and the child threw
// «Vitest failed to find the current suite» (CI quick of PR #267 at f2494bb7).
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { describe, expect, it } from "vitest";

const helper = pathToFileURL(join(process.cwd(), "tests/support/temp-dir.ts")).href;
const child = `
const { tempDir } = await import(${JSON.stringify(helper)});
console.log(tempDir("temp-dir-ngoai-vitest-"));
`;

describe("temp-dir outside a vitest worker", () => {
  it("loads under an inherited VITEST and removes its folders when the process exits", () => {
    // Arrange: the child inherits this worker's environment, VITEST included, but not its worker state.
    const env = { ...process.env, VITEST: "true" };

    // Act
    const run = spawnSync(process.execPath, ["--input-type=module", "-e", child], {
      env,
      encoding: "utf8",
    });

    // Assert
    expect(run.stderr).not.toContain("failed to find the current suite");
    expect(run.status).toBe(0);
    const dir = run.stdout.trim();
    expect(dir).toContain("temp-dir-ngoai-vitest-");
    expect(existsSync(dir)).toBe(false);
  });

  it("still sees the vitest worker global inside a worker, so files remove their folders at the file's end", () => {
    // temp-dir.ts hooks afterAll only where this global exists; if vitest renames it, the hook is silently skipped.
    expect(typeof (globalThis as { __vitest_worker__?: unknown }).__vitest_worker__).not.toBe(
      "undefined",
    );
  });
});
