// @vitest-environment node
// The commands of the record, run in folders of their own with a stand-in for npx that writes down each call and what it
// was given. Three things a grading round would get wrong without a word:
// - vitest leaves out a test file that is not there and still exits 0 while another one matches, so a renamed file would
//   drop its cases: rang/chay.sh looks for every file first;
// - a round runs each command in a fresh shell: the lane and the port of the database are named by the script itself, and
//   commands it runs side by side never share one, for two runs of a test file drop each other's scratch database;
// - a browser test of the sample company that sees a DATABASE_URL opens the sign-in page: it is emptied for those.
import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { delimiter, dirname, join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "../support/temp-dir";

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
/** The lane and the port of each group's database; "" for a group that needs none. */
const POSTGRES: Record<string, string> = {
  choice: "",
  "e2e-look": "nqcb 5725",
  sent: "",
  pending: "nqc 5603",
  call: "nqc 5603",
  draft: "nqcc 5726",
  dates: "nqcd 5727",
  words: "",
  waiting: "nqc 5603",
  shots: "nqce 5728",
};
const GROUPS = Object.keys(POSTGRES);
/** The database of each of the two parts old runs at once. */
const OLD_PARTS = ["nqcf 5730", "nqch 5731"];
/** The database under the screens E12 is judged by, taken while the groups of TOGETHER run. */
const LOOKED_AT = POSTGRES["shots"]!;
/** The groups a round starts together: their evals do not ask to run alone. */
const TOGETHER = readFileSync("_acceptance/don-mot-khoi-mot-kieu/evals.yaml", "utf8")
  .split(/^ {2}- id: /m)
  .filter((one) => !/^ {4}chay_rieng: true$/m.test(one))
  .flatMap((one) => one.match(/^ {4}cmd: bash \S+\/chay\.sh (\S+)$/m)?.[1] ?? []);
/** What a machine with a .env.local would hand to a command. */
const REAL = "postgres://localhost/a-real-one";

function folder() {
  const root = tempDir("run-names-");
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
    for (const call of calls)
      expect(call.split(" url=")[0]!.trim(), "not the database of this group").toBe(
        POSTGRES[group],
      );
    shielded(calls);
  });

  it("the groups a round starts together never share a database", () => {
    expect(TOGETHER.toSorted()).toEqual([
      "choice",
      "dates",
      "draft",
      "e2e-look",
      "old",
      "sent",
      "words",
    ]);
    const theirs = TOGETHER.flatMap((group) =>
      group === "old" ? OLD_PARTS : [POSTGRES[group]!],
    ).filter(Boolean);
    expect(theirs).toHaveLength(5);
    expect(new Set([...theirs, LOOKED_AT]).size).toBe(theirs.length + 1);
  });

  it("two groups on one database wait for each other; the others do not", () => {
    const { root, put } = named();
    // Each call leaves a mark while it runs and says how many others it met.
    put(
      "bin/npx",
      `#!/bin/sh\nmkdir -p "${root}/on"; touch "${root}/on/$$"; sleep 1\nls "${root}/on" | wc -l | tr -d ' ' >> "${root}/met"; sleep 2; rm "${root}/on/$$"\n`,
    );
    chmodSync(join(root, "bin/npx"), 0o755);
    const most = (...groups: string[]) => {
      rmSync(join(root, "met"), { force: true });
      const both = groups.map((group) => `bash "${join(root, RUN)}" ${group} &`).join("\n");
      const out = spawnSync("bash", ["-c", `${both}\nwait`], {
        encoding: "utf8",
        env: {
          HOME: root,
          PATH: `${join(root, "bin")}${delimiter}${process.env["PATH"]}`,
        } as unknown as NodeJS.ProcessEnv,
      });
      expect(out.stderr).toBe("");
      return Math.max(...readFileSync(join(root, "met"), "utf8").trim().split("\n").map(Number));
    };
    expect(most("pending", "waiting"), "ran at once on one database").toBe(1);
    expect(most("e2e-look", "waiting"), "waited for a database of another").toBe(2);
  }, 60_000);

  describe("at most three of the heavy runs of a round are at work at once", () => {
    const HEAVY = ["e2e-look", "draft", "dates", "old-1", "old-2", "shots"];
    /** Starts `groups` together; each call of npx says how many runs it met, and the one given `red` ends with 1. */
    const together = (groups: string[], { red = "never", before = "" } = {}) => {
      const { root, put } = named();
      // A part of old, without a repository to compare: one call, as the others.
      put(
        `${RANG}/old-tests.mjs`,
        `import { spawnSync } from "node:child_process";\nprocess.exit(spawnSync("npx", process.argv.slice(2), { stdio: "inherit" }).status);\n`,
      );
      put(
        "bin/npx",
        `#!/bin/sh\nmkdir -p "${root}/on"; touch "${root}/on/$$"; sleep 1\nls "${root}/on" | wc -l | tr -d ' ' >> "${root}/met"; sleep 1; rm "${root}/on/$$"\ncase "$DB_LANE" in ${red}) exit 1 ;; esac\n`,
      );
      chmodSync(join(root, "bin/npx"), 0o755);
      const each = groups
        .map(
          (group) =>
            `(bash "${join(root, RUN)}" ${group}; echo "${group} $?" >> "${root}/ended") &`,
        )
        .join("\n");
      const run = `bash "${join(root, RUN)}"`;
      const out = spawnSync("bash", ["-c", `${before.replaceAll("RUN", run)}\n${each}\nwait`], {
        encoding: "utf8",
        env: {
          HOME: root,
          PATH: `${join(root, "bin")}${delimiter}${process.env["PATH"]}`,
        } as unknown as NodeJS.ProcessEnv,
        timeout: 50_000,
      });
      const lines = (name: string) => readFileSync(join(root, name), "utf8").trim().split("\n");
      return {
        out,
        most: Math.max(...lines("met").map(Number)),
        ended: Object.fromEntries(lines("ended").map((line) => line.split(" "))),
      };
    };

    it("all six at once: three at most, every one gets its turn, and a red one stays red", () => {
      const { most, ended } = together(HEAVY, { red: "nqch" });
      expect(most).toBe(3);
      expect(ended).toEqual({
        ...Object.fromEntries(HEAVY.map((group) => [group, "0"])),
        "old-2": "1",
      });
    }, 60_000);

    it("a run that is killed gives its place back", () => {
      // Two take both places and are killed with their children; the one after them still gets one.
      const kill = `set -m; RUN draft & a=$!; RUN dates & b=$!; sleep 1.5; kill -9 -- -$a -$b; wait $a $b 2>/dev/null; set +m`;
      const { out, ended } = together(["e2e-look"], { before: kill });
      expect(out.error).toBeUndefined();
      expect(ended).toEqual({ "e2e-look": "0" });
    }, 60_000);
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

  describe("old: the changed tests in two parts at once", () => {
    const PART_OF: Record<string, number> = {
      "tests/e2e-db/c.spec.ts": 1,
      "tests/a.test.ts": 2,
      "tests/db/d.db.test.ts": 2,
      "tests/e2e/b.spec.ts": 2,
    };
    const FILES = Object.keys(PART_OF);
    /** A repository where every file changed since the base. `red`: the command that gets this file ends with 1. */
    const changed = ({ more = [] as string[], red = "never" } = {}) => {
      const { root, put, run } = folder();
      const git = (...args: string[]) =>
        execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
          cwd: root,
          encoding: "utf8",
        }).trim();
      const files = [...FILES, ...more];
      const two = `it("one", () => { expect(1).toBe(1); });\nit("two", () => { expect(2).toBe(2); });\n`;
      put(`${RANG}/old-tests.mjs`, readFileSync(`${RANG}/old-tests.mjs`, "utf8"));
      symlinkSync(resolve("node_modules"), join(root, "node_modules"));
      for (const file of files) put(file, two);
      git("init", "-q");
      git("add", "tests");
      git("commit", "-qm", "base", "--no-verify");
      git("update-ref", "refs/remotes/origin/main", "HEAD");
      put(`${RANG}/base.txt`, git("rev-parse", "HEAD"));
      for (const file of files) put(file, `// changed\n${two}`);
      put(
        "bin/npx",
        `#!/bin/sh\necho "$DB_LANE $DB_PORT url=$DATABASE_URL | $@" >> "${join(root, "calls")}"\ncase "$*" in *${red}*) exit 1 ;; esac\n`,
      );
      chmodSync(join(root, "bin/npx"), 0o755);
      return { root, run };
    };

    it("every file runs once, by the command that knows it, on the database of its part", () => {
      const { root, run } = changed();
      const { status, said, calls } = run("old");
      expect(said).toBe("");
      expect(status).toBe(0);
      expect(calls).toHaveLength(FILES.length);
      for (const [file, part] of Object.entries(PART_OF)) {
        const own = calls.filter((call) => call.includes(file));
        expect(own, file).toHaveLength(1);
        expect(own[0]!.split(" url=")[0], file).toBe(OLD_PARTS[part - 1]);
      }
      // The unit configuration leaves tests/db out without a word.
      const stored = calls.find((call) => call.includes("tests/db/"));
      expect(stored).toContain("vitest run --config vitest.db.config.ts ");
      expect(calls.find((call) => call.includes("tests/e2e-db/"))).toContain(
        " -c playwright.db.config.ts ",
      );
      shielded(calls);

      const alone = spawnSync(process.execPath, [`${RANG}/old-tests.mjs`], {
        cwd: root,
        encoding: "utf8",
        env: { PATH: process.env["PATH"] } as unknown as NodeJS.ProcessEnv,
      });
      expect(alone.status).toBe(2);
      expect(alone.stderr).toContain("run this through chay.sh old");
    });

    it.each(Object.entries(PART_OF))(
      "%s red: the others still run, and the whole is red",
      (red, part) => {
        const { status, said, calls } = changed({ red }).run("old");
        expect(calls).toHaveLength(FILES.length);
        expect(said).toBe(`old: RED in part ${part}\n`);
        expect(status).toBe(1);
      },
    );

    it.each(["tests/db/e.test.ts", "tests/f.spec.ts"])(
      "%s, which no part runs: red before anything runs",
      (stray) => {
        const { status, said, calls } = changed({ more: [stray] }).run("old");
        expect(calls).toEqual([]);
        expect(said).toContain(`not run by exactly one part: ${stray}`);
        expect(status).not.toBe(0);
      },
    );
  });

  describe("old-db: the whole browser suite in three parts at once", () => {
    const SIZES = ["360", "414", "1024", "1440"];
    const SPECS = ["a", "b", "c"].map((name) => `tests/e2e-db/${name}.spec.ts`);
    /**
     * A stand-in for Playwright with one test per file and size, and the sign-in every run brings along. It lists the
     * tests of what it was given, or writes the run down and leaves with 1 when it is the one to be red. `loses`: a file no
     * run of a part knows, though the whole suite has it.
     */
    const suite = ({ red = "never", loses = "none" } = {}) => {
      const { root, put, run } = named();
      for (const spec of SPECS) put(spec, "");
      put("db/scripts/ci-db.sh", readFileSync("db/scripts/ci-db.sh", "utf8"));
      put(`${RANG}/old-db-parts.mjs`, readFileSync(`${RANG}/old-db-parts.mjs`, "utf8"));
      put(
        "bin/npx",
        `#!/usr/bin/env node
const { appendFileSync, readdirSync } = require("node:fs");
const args = process.argv.slice(2);
const given = args.filter((a) => a.startsWith("tests/"));
const sizes = args.filter((a) => /^--project=\\d+$/.test(a)).map((a) => a.slice(10));
if (args.includes("--list")) {
  const files = given.length ? given.filter((f) => !f.includes("${loses}")) : readdirSync("tests/e2e-db").map((f) => "tests/e2e-db/" + f);
  console.log("  [phien] \u203a phien.setup.ts:1:1 \u203a signs in");
  for (const size of sizes.length ? sizes : ${JSON.stringify(SIZES)})
    for (const f of files) console.log("  [" + size + "] \u203a " + f + ":1:1 \u203a works");
} else {
  const line = process.env.DB_LANE + " " + process.env.DB_PORT + " " + sizes + " " + given.join(",");
  appendFileSync("${root}/calls", line + "\\n");
  console.log("ran " + line);
  if (line.includes("${red}")) process.exit(1);
}
`,
      );
      chmodSync(join(root, "bin/npx"), 0o755);
      return run("old-db");
    };

    it("every file runs once at each size, each part on a Postgres of its own", () => {
      const { status, said, calls } = suite();
      expect(said).toBe("");
      expect(status).toBe(0);
      const ran = calls.flatMap((call) => {
        const [lane, port, size, files] = call.split(" ");
        return files!
          .split(",")
          .map((file) => ({ on: `${lane} ${port}`, what: `${size} ${file}` }));
      });
      const all = [...SPECS, "tests/e2e-db/don-mot-kieu.spec.ts"];
      expect(ran.map(({ what }) => what).toSorted()).toEqual(
        SIZES.flatMap((size) => all.map((file) => `${size} ${file}`)).toSorted(),
      );
      expect([...new Set(ran.map(({ on }) => on))].toSorted()).toEqual([
        "nqc 5603",
        "nqcb 5725",
        "nqcc 5726",
      ]);
    });

    it.each([
      ["1", "nqc 5603 1440"],
      ["2", "nqcb 5725 414"],
      ["3", "nqcc 5726 1024"],
    ])(
      "a red run in part %s: the others still run to their end, and the whole is red",
      (part, red) => {
        const { status, said, calls } = suite({ red });
        expect(calls).toHaveLength(8);
        expect(said).toContain(`old-db: RED in part ${part}\n`);
        expect(status).toBe(1);
      },
    );

    it("a test that is in no part: red before anything runs", () => {
      const { status, said, calls } = suite({ loses: "b.spec" });
      expect(calls).toEqual([]);
      expect(said).toContain("in no part: [360] › tests/e2e-db/b.spec.ts:1:1 › works");
      expect(status).not.toBe(0);
    });
  });
});
