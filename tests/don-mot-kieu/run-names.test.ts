// @vitest-environment node
// The commands of the record, run in folders of their own with a stand-in for npx that writes down each call and what it
// was given. Three things a grading round would get wrong without a word:
// - vitest leaves out a test file that is not there and still exits 0 while another one matches, so a renamed file would
//   drop its cases: rang/chay.sh looks for every file first;
// - a round runs each command in a fresh shell: the lane and the port of the database are named by the script itself;
// - a browser test of the sample company that sees a DATABASE_URL opens the sign-in page: it is emptied for those.
import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, dirname, join, resolve } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

const RANG = "_acceptance/don-mot-khoi-mot-kieu/rang";
const RUN = `${RANG}/chay.sh`;
const script = readFileSync(RUN, "utf8");
/** Every test path the script names, its folder variable written out; comments name none. */
const NAMED = [
  ...new Set(
    [
      ...script
        .replace(/^\s*#.*$/gm, "")
        .replaceAll("$T/", "tests/don-mot-kieu/")
        .matchAll(/tests\/[\w./-]+/g),
    ].map(([path]) => path),
  ),
].filter((path) => path !== "tests/don-mot-kieu");
const GROUPS = [
  "choice",
  "e2e-look",
  "sent",
  "pending",
  "call",
  "draft",
  "dates",
  "words",
  "waiting",
  "old-db",
];
/** What a machine with a .env.local would hand to a command. */
const REAL = "postgres://localhost/a-real-one";

const made: string[] = [];
afterAll(() => made.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

function folder() {
  const root = mkdtempSync(join(tmpdir(), "run-names-"));
  made.push(root);
  const put = (path: string, text: string) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  };
  put(RUN, script);
  put(
    "bin/npx",
    `#!/bin/sh\necho "$DB_LANE $DB_PORT url=$DATABASE_URL | $@" >> "${join(root, "calls")}"\n`,
  );
  chmodSync(join(root, "bin/npx"), 0o755);
  const run = (group: string, env: Record<string, string> = {}) => {
    rmSync(join(root, "calls"), { force: true });
    const out = spawnSync("bash", [join(root, RUN), group], {
      encoding: "utf8",
      env: {
        HOME: root,
        PATH: `${join(root, "bin")}${delimiter}${process.env["PATH"]}`,
        DATABASE_URL: REAL,
        ...env,
      } as unknown as NodeJS.ProcessEnv,
    });
    const calls = existsSync(join(root, "calls")) ? readFileSync(join(root, "calls"), "utf8") : "";
    return { status: out.status, said: out.stderr, calls: calls.split("\n").filter(Boolean) };
  };
  return { root, put, run };
}
type Out = ReturnType<ReturnType<typeof folder>["run"]>;

/** A folder where every named path is there but `gone`. */
function named(gone?: string) {
  const at = folder();
  for (const path of NAMED) {
    if (path === gone) continue;
    if (/\.tsx?$/.test(path)) at.put(path, "");
    else mkdirSync(join(at.root, path), { recursive: true });
  }
  return at;
}

const isSample = (call: string) => call.includes("| playwright ") && !call.includes(" -c ");
/** The sample company sees no database; every other command keeps what it was given. */
function shielded(calls: string[]) {
  for (const call of calls)
    expect(call, "the sample company sees a database, or a database test lost it").toContain(
      isSample(call) ? "url= |" : `url=${REAL} |`,
    );
}

describe("the commands of the record, each in a fresh shell", () => {
  const whole = named();
  const outs = new Map<string, Out>();
  const out = (group: string) => {
    if (!outs.has(group)) outs.set(group, whole.run(group));
    return outs.get(group)!;
  };

  it("every path named is in the repository", () => {
    expect(NAMED.length).toBeGreaterThanOrEqual(17);
    expect(NAMED.filter((path) => !existsSync(path))).toEqual([]);
  });

  it.each(GROUPS)("%s: runs with nothing set from outside", (group) => {
    const { status, said, calls } = out(group);
    expect(said).toBe("");
    expect(status).toBe(0);
    expect(calls.length).toBeGreaterThan(0);
    for (const call of calls) expect(call, "no lane or port of its own").toMatch(/^nqc 5603 /);
    shielded(calls);
  });

  it("a lane and a port set by the caller win", () => {
    const { calls } = whole.run("dates", { DB_LANE: "other", DB_PORT: "5999" });
    for (const call of calls) expect(call).toMatch(/^other 5999 /);
  });

  it.each(NAMED)("%s not there: every group that names it stops, and says which", (gone) => {
    const users = GROUPS.filter((group) => out(group).calls.some((call) => call.includes(gone)));
    expect(users.length, "no group runs it").toBeGreaterThan(0);
    const without = named(gone);
    for (const group of users) {
      const { status, said, calls } = without.run(group);
      expect(status, `${group} went on without it`).not.toBe(0);
      expect(said).toContain(`no such test file: ${gone}`);
      expect(calls.filter((call) => call.includes(gone))).toEqual([]);
    }
  });

  it("old: the changed tests of each kind run, the sample company's without a database", () => {
    const { root, put, run } = folder();
    const git = (...args: string[]) =>
      execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
        cwd: root,
        encoding: "utf8",
      }).trim();
    const FILES = ["tests/a.test.ts", "tests/e2e/b.spec.ts", "tests/e2e-db/c.spec.ts"];
    const two = `it("one", () => { expect(1).toBe(1); });\nit("two", () => { expect(2).toBe(2); });\n`;
    put(`${RANG}/old-tests.mjs`, readFileSync(`${RANG}/old-tests.mjs`, "utf8"));
    symlinkSync(resolve("node_modules"), join(root, "node_modules"));
    for (const file of FILES) put(file, two);
    git("init", "-q");
    git("add", "tests");
    git("commit", "-qm", "base", "--no-verify");
    git("update-ref", "refs/remotes/origin/main", "HEAD");
    put(`${RANG}/base.txt`, git("rev-parse", "HEAD"));
    for (const file of FILES) put(file, `// changed\n${two}`);

    const { status, said, calls } = run("old");
    expect(said).toBe("");
    expect(status).toBe(0);
    for (const file of FILES)
      expect(
        calls.filter((call) => call.includes(file)),
        file,
      ).toHaveLength(1);
    for (const call of calls) expect(call).toMatch(/^nqc 5603 /);
    shielded(calls);

    const alone = spawnSync(process.execPath, [`${RANG}/old-tests.mjs`], {
      cwd: root,
      encoding: "utf8",
      env: { PATH: process.env["PATH"] } as unknown as NodeJS.ProcessEnv,
    });
    expect(alone.status).toBe(2);
    expect(alone.stderr).toContain("run this through chay.sh old");
  });
});
