/**
 * Every covered screen of the register is exactly one worker group per copy (row CM-2). Playwright hands work to its
 * workers by group: a whole spec file is one group unless the suite says otherwise, and the register-driven suite is
 * one file, so all its screens once ran one after the other on one worker (13 minutes of a 33-minute run).
 * The groups are read from Playwright itself: `--list` with a reporter that sees the suite tree of the run.
 */
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { beforeAll, describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SCREENS_DIR = join(ROOT, "design/screens");
const SIZES = ["1024", "1440", "360", "414"];
/** The parts of the suite that are no screen: the grid sample, plain and slowed, and the hand-over case. */
const OTHER_BLOCKS = [
  "vung hieu-chuan",
  "cham › vung hieu-chuan",
  "giao man can dang nhap",
] as const;
const BLOCK = /^(?:cham › )?(?:man \S+|vung hieu-chuan|giao man can dang nhap)(?= › )/;

interface Case {
  size: string;
  title: string;
  group: string;
}

/**
 * Follows createTestGroups of Playwright 1.65 (playwright/lib/runner): outside a "parallel" suite the file is one
 * group; inside one, the outermost "default" or "serial" suite is a group, and a test with none is a group of its own.
 * `_parallelMode` is internal: when a new version renames it, no mode is read and the test goes red.
 */
const REPORTER = `
const { writeFileSync } = require("node:fs");
module.exports = class {
  onBegin(config, root) {
    const cases = root.allTests().map((test) => {
      let parallel = false, own = null;
      for (let s = test.parent; s; s = s.parent) {
        if (s._parallelMode === undefined) throw new Error("no _parallelMode on a suite");
        if (s._parallelMode === "parallel") parallel = true;
        if (s._parallelMode === "default" || s._parallelMode === "serial") own = s;
      }
      const [, size, , ...rest] = test.titlePath();
      const group = !parallel ? "file" : own ? "suite " + own.titlePath().join(" › ") : "test " + test.id;
      return { size, title: rest.join(" › "), group };
    });
    writeFileSync(process.env.GROUPS_OUT, JSON.stringify(cases));
  }
  onError(error) { console.error(error.message); }
};
`;

function listCases(): Case[] {
  const dir = tempDir("bo-man-song-song-");
  const reporter = join(dir, "groups.cjs");
  const out = join(dir, "groups.json");
  writeFileSync(reporter, REPORTER);
  const r = spawnSync(
    "npx",
    ["playwright", "test", "tests/e2e/screens/screens.spec.ts", "--list", `--reporter=${reporter}`],
    // The port is set, so loading the config claims none that another test of this run may be counting.
    { cwd: ROOT, encoding: "utf8", env: { ...process.env, E2E_PORT: "4999", GROUPS_OUT: out } },
  );
  if (r.status !== 0) throw new Error(`playwright --list: ${r.stdout}${r.stderr}`);
  return JSON.parse(readFileSync(out, "utf8")) as Case[];
}

/** Every screen of the register, with the reason it gets no suite; read here, not through the suite's own list. */
function readScreens(): { id: string; left: string | null }[] {
  return readdirSync(SCREENS_DIR)
    .filter((f) => f.endsWith(".yaml") && !f.startsWith("_"))
    .map((f) => {
      const text = readFileSync(join(SCREENS_DIR, f), "utf8");
      const field = (name: string): string =>
        new RegExp(`^${name}: (\\S+)`, "m").exec(text)?.[1] ?? "";
      if (field("status") === "planned") return { id: field("id"), left: "planned" };
      return { id: field("id"), left: field("audience") === "dev" ? "dev" : null };
    });
}

/** What is wrong with the groups of one run, for these covered screens. Empty: one group per screen and copy. */
function groupProblems(cases: Case[], covered: string[]): string[] {
  if (cases.length === 0) return ["không đọc được bài nào"];
  const problems = new Set<string>();
  const sizes = [...new Set(cases.map((c) => c.size))].sort();
  if (sizes.join() !== SIZES.join()) problems.add(`khổ màn khác bốn khổ: ${sizes.join(", ")}`);
  const expected = new Set([
    ...covered.flatMap((id) => [`man ${id}`, `cham › man ${id}`]),
    ...OTHER_BLOCKS,
  ]);
  for (const size of sizes) {
    const blocksOf = new Map<string, Set<string>>();
    const groupsOf = new Map<string, Set<string>>();
    for (const c of cases.filter((x) => x.size === size)) {
      const block = BLOCK.exec(c.title)?.[0];
      if (!block) {
        problems.add(`bài ngoài mọi khối: ${c.title}`);
        continue;
      }
      blocksOf.set(c.group, (blocksOf.get(c.group) ?? new Set()).add(block));
      groupsOf.set(block, (groupsOf.get(block) ?? new Set()).add(c.group));
    }
    for (const blocks of blocksOf.values())
      if (blocks.size > 1) problems.add(`một nhóm chứa nhiều màn: ${[...blocks].join(", ")}`);
    for (const [block, groups] of groupsOf) {
      const name = block.replace(/(?:man|vung) /, "");
      if (groups.size > 1) problems.add(`màn bị xé ra nhiều nhóm: ${name}`);
      if (!expected.has(block)) problems.add(`màn lạ ngoài sổ: ${name}`);
    }
    for (const block of expected)
      if (!groupsOf.has(block)) problems.add(`màn không có nhóm: ${block.replace("man ", "")}`);
  }
  return [...problems];
}

describe("the register-driven suite, split among the workers", () => {
  let cases: Case[] = [];
  let covered: string[] = [];
  beforeAll(() => {
    cases = listCases();
    const screens = readScreens();
    covered = screens.filter((s) => s.left === null).map((s) => s.id);
    const left = screens.filter((s) => s.left !== null);
    console.log(
      `so man: ${screens.length}, phủ ${covered.length}, không phủ ${left.length}: ${left.map((s) => `${s.id} — ${s.left}`).join(", ")}`,
    );
  }, 60_000);

  it("gives every covered screen one group for each copy, at every size", () => {
    expect(covered.length).toBeGreaterThan(0);
    expect(groupProblems(cases, covered)).toEqual([]);
    const groups = new Set(cases.map((c) => `${c.size} ${c.group}`)).size / SIZES.length;
    expect(groups).toBe(2 * covered.length + OTHER_BLOCKS.length);
    console.log(
      `nhom: ${covered.length} màn, ${groups} nhóm mỗi khổ, ${SIZES.length} khổ, 0 nhóm chứa hai màn, 0 màn bị xé`,
    );
  });

  it("names the fault when groups are joined, torn, missing or empty", () => {
    const [first, second] = covered as [string, string];
    const of = (id: string) => (c: Case) => c.title.startsWith(`man ${id} › `);
    const joined = cases.map((c) =>
      of(first)(c) || of(second)(c) ? { ...c, group: "one worker" } : c,
    );
    expect(groupProblems(joined, covered)).toEqual([
      `một nhóm chứa nhiều màn: man ${first}, man ${second}`,
    ]);
    const torn = cases.map((c, i) => (of(first)(c) ? { ...c, group: `test ${i}` } : c));
    expect(groupProblems(torn, covered)).toEqual([`màn bị xé ra nhiều nhóm: ${first}`]);
    const missing = cases.filter((c) => !of(first)(c));
    expect(groupProblems(missing, covered)).toEqual([`màn không có nhóm: ${first}`]);
    expect(groupProblems(cases, covered.slice(1))).toEqual([
      `màn lạ ngoài sổ: ${first}`,
      `màn lạ ngoài sổ: cham › ${first}`,
    ]);
    expect(groupProblems([], covered)).toEqual(["không đọc được bài nào"]);
  });
});
