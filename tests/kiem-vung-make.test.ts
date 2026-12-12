// The «paths of a signed record» guard (_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs) ran only in the
// `gate` job of CI, so three times on 2026-12-12 a record went red after its signature for a check no lane had run
// before pushing. Two targets bring it to the lane's machine: `make kiem-vung` runs exactly what the gate job runs and
// fails when the machine has no acceptance-gate kit; `make kiem-vung-khi-co-kit` is the one `make check` runs, and
// skips with a loud line on a machine without the kit (the CI job `check-quick` has none; the `gate` job runs the guard
// there with the kit fetched by tag).
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
const GUARD = "_acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs";

/** `make` with no kit anywhere: an empty plugin registry and no CLAUDE_PLUGIN_ROOT. `-o derived` skips the drawing step. */
function makeWithoutKit(target: string) {
  const { CLAUDE_PLUGIN_ROOT: _unset, ...env } = process.env;
  return spawnSync("make", ["-o", "derived", target], {
    cwd: ROOT,
    encoding: "utf8",
    env: { ...env, PLUGIN_REGISTRY: join(ROOT, "tests", "does-not-exist.json") },
  });
}

function dryRun(target: string): string {
  const r = spawnSync("make", ["-n", "-o", "derived", target], { cwd: ROOT, encoding: "utf8" });
  return `${r.stdout}${r.stderr}`;
}

describe("make kiem-vung: the record-paths guard on the lane's machine", () => {
  it("runs the same command the gate job of CI runs", () => {
    const ci = readFileSync(join(ROOT, ".github", "workflows", "ci.yml"), "utf8");
    expect(ci, "the gate job still runs the guard by this command").toContain(`run: node ${GUARD}`);
    expect(dryRun("kiem-vung")).toContain(`node ${GUARD}`);
  });

  it("fails on a machine without the kit instead of passing without a look", () => {
    const r = makeWithoutKit("kiem-vung");
    expect(r.status, `${r.stdout}${r.stderr}`).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toContain("không có kit");
  });

  it("is part of make check, in a form that skips and says so when the kit is absent", () => {
    expect(dryRun("check")).toContain(GUARD);
    const r = makeWithoutKit("kiem-vung-khi-co-kit");
    expect(r.status, `${r.stdout}${r.stderr}`).toBe(0);
    expect(r.stdout).toContain("kiem-vung: bỏ qua");
    expect(r.stdout).toContain("make kiem-vung");
  });
});
