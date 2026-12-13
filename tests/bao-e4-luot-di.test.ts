// E4 of _acceptance/e2e-main-het-gio (AC-4): the report of the no-session lane must hold every walk of the screen × role
// matrix at each of the four widths. It used to turn red only when no walk ran or a walk was red, so a missing width or a
// few missing walks passed (the reviewers' finding «bao-e4 never checks that every register walk ran at each width»; the
// owner accepted it as a named line of AC-4 and left the tightening for later). These cases hold the red sides.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = join(__dirname, "..");
const BAO = join("_acceptance", "e2e-main-het-gio", "rang", "bao-e4.mjs");
const LANE = "may giu nut: lan khong phien";
const WIDTHS = ["360", "414", "1024", "1440"];
const WALKS = [
  ["inventory", "ListAgent"],
  ["inventory", "BuyerAgent"],
  ["contacts", "ListAgent"],
  ["sent", "khach"],
] as const;

type Key = `${string}|${string}|${string}`;
const allKeys = (): Key[] =>
  WALKS.flatMap(([man, vai]) => WIDTHS.map((kho): Key => `${man}|${vai}|${kho}`));

/** A Playwright JSON report of the lane: one test per key, `status` per key (default passed). */
function reportOf(keys: Key[], status: Record<string, string> = {}): string {
  const specs = WALKS.map(([man, vai]) => ({
    title: `${man} × ${vai}`,
    tests: keys
      .filter((k) => k.startsWith(`${man}|${vai}|`))
      .map((k) => ({
        projectName: k.split("|")[2],
        timeout: 30_000,
        results: [{ status: status[k] ?? "passed", duration: 1500 }],
      })),
  }));
  return JSON.stringify({
    suites: [{ title: "may-giu-nut.spec.ts", suites: [{ title: LANE, specs }] }],
  });
}

function run(report: string, expected: Key[]) {
  const dir = tempDir("bao-e4-");
  writeFileSync(join(dir, "report.json"), report);
  writeFileSync(join(dir, "ky-vong.json"), JSON.stringify({ walks: expected }));
  const r = spawnSync(
    "node",
    [BAO, join(dir, "report.json"), "--ky-vong", join(dir, "ky-vong.json")],
    { cwd: ROOT, encoding: "utf8" },
  );
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

describe("bao-e4: every walk of the matrix at each width (AC-4)", () => {
  it("passes when every expected walk ran green at every width, and prints the count per width", () => {
    const r = run(reportOf(allKeys()), allKeys());
    expect(r.code, r.out).toBe(0);
    for (const kho of WIDTHS) expect(r.out).toContain(`4 lượt đi xanh ở ${kho} (của 4, sổ có 4)`);
  });

  it("is red when a whole width is missing from the report", () => {
    const keys = allKeys().filter((k) => !k.endsWith("|414"));
    const r = run(reportOf(keys), allKeys());
    expect(r.code, r.out).toBe(1);
    expect(r.out).toContain("chay.sh: thiếu khổ 414: 0 lượt đi của 4");
  });

  it("is red when one walk is missing at one width, and names it", () => {
    const keys = allKeys().filter((k) => k !== "contacts|ListAgent|1024");
    const r = run(reportOf(keys), allKeys());
    expect(r.code, r.out).toBe(1);
    expect(r.out).toContain("chay.sh: thiếu lượt đi contacts|ListAgent|1024");
  });

  it("is red when a walk is red, and when a walk the register no longer holds is the only thing that ran", () => {
    const red = run(reportOf(allKeys(), { "sent|khach|360": "failed" }), allKeys());
    expect(red.code, red.out).toBe(1);
    expect(red.out).toContain("sent|khach|360");
    const stale = run(
      reportOf(["sent|khach|360"]),
      allKeys().filter((k) => !k.startsWith("sent|")),
    );
    expect(stale.code, stale.out).toBe(1);
  });

  it("is red with the pinned line when no walk ran, and cannot judge when the matrix is empty", () => {
    const none = run(JSON.stringify({ suites: [] }), allKeys());
    expect(none.code, none.out).toBe(1);
    expect(none.out).toContain("chay.sh: 0 ca chay");
    const empty = run(reportOf(allKeys()), []);
    expect(empty.code, empty.out).toBe(2);
    expect(empty.out).toContain("chay.sh: sổ màn × vai rỗng");
  });
});
