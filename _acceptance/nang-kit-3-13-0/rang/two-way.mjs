// AC-8: every measure both ways. Each case is green on a sound input read from the real sources, and red with the message
// pinned in evals.yaml once the one thing the case names is broken.
//   node --test two-way.mjs                                       all cases
//   node --test --test-name-pattern='^kit-diff/' two-way.mjs      the cases of one measure
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { after, describe, test } from "node:test";

import * as ciLine from "./ci-line.mjs";
import * as ciRun from "./ci-run.mjs";
import { ciKit, gateJob } from "./ci-tag.mjs";
import * as gateBranch from "./gate-branch.mjs";
import * as kiemBanCai from "./kiem-ban-cai.mjs";
import * as kitDiff from "./kit-diff.mjs";
import { commitAll, coreOf, dropTemp, fetchKit, git, gitList, gitShow, lines, mergeBase, remoteTag, repoRoot, runGate, short, tempDir, tempsLeft, workClone } from "./kit.mjs";
import * as longList from "./long-list.mjs";
import { CASES, CI, CI_CHANGED, CI_PATCH, DA, NEW_KIT, OLD_KIT, RECORD, SETTINGS, SLUG } from "./matrix.mjs";
import * as settings from "./settings.mjs";
import * as tag from "./tag.mjs";

const ROOT = repoRoot();
const BASE = mergeBase(ROOT);
// Inputs shared by the cases of one measure, read once and only when a case asks.
const once = (read) => {
  let made;
  return () => (made ??= read());
};
const base = (file) => gitShow(ROOT, BASE, file);

const defined = [];
function kase(measure, name, run) {
  defined.push(`${measure}/${name}`);
  test(`${measure}/${name}`, run);
}
const missingCase = (names) => {
  const pairs = Object.entries(CASES).flatMap(([m, list]) => list.map((n) => `${m}/${n}`));
  const none = pairs.find((p) => !names.includes(p));
  if (none) return `two-way: no case for ${none}`;
  const extra = names.find((n, i) => !pairs.includes(n) || names.indexOf(n) !== i);
  return extra ? `two-way: ${extra} is not in the matrix once` : null;
};

const green = (r, what = "the sound input") => assert.equal(r.ok, true, `${what} is not green: ${lines(r).join(" | ")}`);
function red(r, message, code) {
  assert.equal(r.ok, false, `green on the broken input: ${lines(r).join(" | ")}`);
  assert.ok(
    lines(r).some((l) => l.startsWith(message)),
    `want «${message}», got: ${lines(r).join(" | ")}`,
  );
  assert.equal(r.code, code, "exit code");
}
// Replace one piece of a text, or stop: a case that breaks nothing proves nothing.
function swap(text, from, to) {
  assert.ok(text.includes(from), `fixture: no «${from}»`);
  return text.replace(from, to);
}
const without = (list, item) => {
  assert.ok(list.includes(item), `fixture: no ${item}`);
  return list.filter((x) => x !== item);
};

// ---- Trees for the real gate: main without its records, so a run takes seconds --------------------------------------
const atMain = (dir) => {
  for (const ref of ["refs/heads/main", "refs/remotes/origin/main"]) git(dir, "update-ref", ref, "HEAD");
  return dir;
};
const patched = () => {
  const dir = workClone(BASE, { root: ROOT, main: BASE });
  for (const e of readdirSync(join(dir, "_acceptance"), { withFileTypes: true }))
    if (e.isDirectory()) rmSync(join(dir, "_acceptance", e.name), { recursive: true });
  commitAll(dir, "main without records");
  atMain(dir);
  writeFileSync(join(dir, SETTINGS), settings.edited(readFileSync(join(dir, SETTINGS), "utf8")));
  execFileSync("git", ["-C", dir, "apply", join(ROOT, CI_PATCH)]);
  return dir;
};
// The branch as it stands before the owner signs: both pins and this record, without a report.
const branch = once(() => {
  const dir = patched();
  cpSync(join(ROOT, RECORD), join(dir, RECORD), { recursive: true });
  rmSync(join(dir, RECORD, "evidence-report.md"), { force: true });
  const contract = join(dir, RECORD, "contract.md");
  writeFileSync(contract, readFileSync(contract, "utf8").replace(/^status: .*$/m, "status: implemented"));
  commitAll(dir, "the branch");
  return dir;
});
const noRecord = once(() => {
  const dir = patched();
  commitAll(dir, "the pins without a record");
  return dir;
});
const gateOn = (dir) => runGate(coreOf(NEW_KIT), dir(), ["--base", "origin/main"]);
const branchGate = once(() => gateOn(branch));

after(() => {
  for (const dir of tempsLeft()) dropTemp(dir);
  assert.deepEqual(tempsLeft(), []);
});

test("every pair of the matrix has exactly one case", () => {
  assert.equal(missingCase(defined), null);
  assert.equal(missingCase(without(defined, "tag/tree")), "two-way: no case for tag/tree");
});

describe("both ways", { concurrency: 4 }, () => {
  // ---- E1 ----
  const sound1 = once(() => ({ text: settings.edited(base(SETTINGS)), baseText: base(SETTINGS), plugins: settings.kitPlugins(fetchKit(NEW_KIT)) }));
  const e1 = (name, edit, message) =>
    kase("settings", name, () => {
      green(settings.judge(sound1()));
      red(settings.judge({ ...sound1(), text: edit(sound1().text) }), message);
    });
  e1("base", () => base(SETTINGS), "settings: marketplace delivery-loop is phanlemanh/delivery-loop at v3.12.0, want phanlemanh/delivery-loop at v3.13.0");
  e1(
    "no-design-ref",
    (t) => swap(t, ',\n        "ref": "v0.145.0"', ""),
    "settings: marketplace design-assembly is phanlemanh/design-assembly at no ref, want phanlemanh/design-assembly at v0.145.0",
  );
  e1("permission", (t) => swap(t, '"Edit(./.github/workflows/**)",', ""), "settings: differs from origin/main in more than the two refs");
  e1(
    "plugin-off",
    (t) => swap(t, '"knowledge@delivery-loop": true', '"knowledge@delivery-loop": false'),
    "settings: plugins on differ from the kit v3.13.0 marketplace",
  );

  // ---- E2 ----
  const sound2 = once(() => ({
    kitRemote: `${NEW_KIT.sha}\trefs/tags/${NEW_KIT.tag}\n`,
    daRemote: remoteTag(DA),
    ...tag.readKit(fetchKit(NEW_KIT)),
    stamp: tag.readStamp(ROOT),
  }));
  const old = once(() => tag.readKit(fetchKit(OLD_KIT)));
  const e2 = (name, change, message, code) =>
    kase("tag", name, () => {
      green(tag.judge(sound2()));
      red(tag.judge({ ...sound2(), ...change() }), message, code);
    });
  e2("tree", () => ({ tree: old().tree }), `tag: plugins tree of v3.13.0 is ${OLD_KIT.tree}, want ${NEW_KIT.tree}`);
  e2(
    "commit",
    () => ({ kitRemote: `${"0".repeat(40)}\trefs/tags/v3.13.0\n${OLD_KIT.sha}\trefs/tags/v3.13.0^{}\n` }),
    `tag: v3.13.0 points at ${OLD_KIT.sha}, want ${NEW_KIT.sha}`,
  );
  e2("missing", () => ({ kitRemote: "" }), "tag: v3.13.0 not found on GitHub", 2);
  e2("version", () => ({ versions: { ...sound2().versions, "feature-loop": old().versions["feature-loop"] } }), "tag: feature-loop is 3.12.0, want 3.13.0");
  e2("design-commit", () => ({ daRemote: `${OLD_KIT.sha}\trefs/tags/v0.145.0\n` }), `tag: v0.145.0 points at ${OLD_KIT.sha}, want ${DA.sha}`);
  e2("design-stamp", () => ({ stamp: "0.146.0" }), "tag: the repository carries design-assembly 0.146.0, want 0.145.0");

  // ---- E3 ----
  const sound3 = once(() => ({
    text: swap(base(CI), CI_CHANGED.from, CI_CHANGED.to),
    baseText: base(CI),
    patchText: readFileSync(join(ROOT, CI_PATCH), "utf8"),
  }));
  const e3 = (name, change, message) =>
    kase("ci-line", name, () => {
      green(ciLine.judge(sound3()));
      red(ciLine.judge({ ...sound3(), ...change(sound3()) }), message);
    });
  e3("base", () => ({ text: base(CI) }), "ci-line: KIT_TAG of the gate job is v3.12.0, want v3.13.0");
  e3(
    "second-line",
    ({ text }) => ({ text: swap(text, "runs-on: ubuntu-24.04", "runs-on: ubuntu-latest") }),
    "ci-line: ci.yml differs from origin/main in 2 lines",
  );
  e3(
    "patch",
    ({ patchText }) => ({ patchText: swap(patchText, `+      ${CI_CHANGED.to}`, "+      KIT_TAG: v9.9.9") }),
    "ci-line: ci-kit-tag.patch does not give the ci.yml of HEAD",
  );
  e3(
    "other-job",
    () => ({ text: `${base(CI)}\n  other:\n    runs-on: ubuntu-24.04\n    env:\n      ${CI_CHANGED.to}\n    steps:\n      - run: "true"\n` }),
    "ci-line: KIT_TAG v3.13.0 sits outside the gate job",
  );

  // ---- E4 ----
  const sound4 = once(() => kiemBanCai.run(fetchKit(NEW_KIT)));
  const counted = (r, edit) => {
    const last = r.out.trimEnd().split("\n").pop();
    const [, n] = last.match(/ĐẠT (\d+)\//);
    return { ...r, out: swap(r.out, last, last.replace(`ĐẠT ${n}/${n}`, edit(Number(n)))) };
  };
  kase("kiem-ban-cai", "old-source", async () => {
    green(kiemBanCai.judge(await sound4()));
    red(
      kiemBanCai.judge(await kiemBanCai.run(fetchKit(NEW_KIT), ["--nguon-cai", fetchKit(OLD_KIT)])),
      "kiem-ban-cai: kiem-ban-cai.mjs of v3.13.0 --ref v3.13.0 exit 1",
    );
  });
  kase("kiem-ban-cai", "one-short", async () => {
    const r = await sound4();
    green(kiemBanCai.judge(r));
    const n = Number(kiemBanCai.lastLine(r.out).match(/ĐẠT (\d+)\//)[1]);
    red(kiemBanCai.judge(counted(r, () => `ĐẠT ${n - 1}/${n}`)), `kiem-ban-cai: passed ${n - 1} of ${n} checks`);
  });
  kase("kiem-ban-cai", "none", async () => {
    green(kiemBanCai.judge(await sound4()));
    red(kiemBanCai.judge(counted(await sound4(), () => "ĐẠT 0/0")), "kiem-ban-cai: passed 0 checks, want at least 1");
  });

  // ---- E5 ----
  const sound5 = once(() => kitDiff.readInput(ROOT, fetchKit(OLD_KIT), fetchKit(NEW_KIT)));
  const e5 = (name, change, message) =>
    kase("kit-diff", name, async () => {
      const input = await sound5();
      green(kitDiff.judge(input));
      red(kitDiff.judge({ ...input, ...change(input) }), message);
    });
  const first = ([x, ...rest], change) => [{ ...x, ...change(x) }, ...rest];
  e5(
    "matrix",
    ({ changed }) => ({ changed: [...changed, `${NEW_KIT.core}/scripts/recheck-evidence.cjs`] }),
    "kit-diff: changed files differ from the matrix (plugins/acceptance-gate/scripts/recheck-evidence.cjs)",
  );
  e5(
    "code-line",
    ({ scripts }) => ({ scripts: first(scripts, (s) => ({ new: `${s.new}// one more line\n` })) }),
    "kit-diff: plugins/acceptance-gate/scripts/ban-do-khuon.cjs changes more than the room for the output of git",
  );
  e5(
    "copy-list",
    ({ copies }) => ({ copies: { ...copies, new: first(copies.new, (c) => ({ text: `${c.text}\n` })) } }),
    "kit-diff: INIT-CI-COPY-LIST changes: 42 to 42 entries",
  );
  e5(
    "copy",
    ({ repoFiles, copies }) => ({ repoFiles: [...repoFiles, copies.new[0].dest] }),
    "kit-diff: repo carries a copy of",
  );
  e5(
    "executor",
    ({ executors }) => ({ executors: first(executors, (e) => ({ new: `${e.new}\n` })) }),
    "kit-diff: executor file scripts/product-map.mjs differs between v3.12.0 and v3.13.0",
  );
  e5(
    "fetch",
    () => ({ job: gateJob(swap(base(CI), '"refs/tags/$KIT_TAG"', '"refs/heads/main"')) }),
    "kit-diff: the gate job does not fetch refs/tags/$KIT_TAG",
  );
  e5(
    "run",
    () => ({ job: gateJob(swap(base(CI), 'bash "$CLAUDE_PLUGIN_ROOT/scripts/pre-merge-check.sh"', 'bash "$GITHUB_WORKSPACE/scripts/pre-merge-check.sh"')) }),
    "kit-diff: the gate job does not run pre-merge-check.sh of the fetched kit",
  );

  // ---- E6 ----
  const sound6 = once(() => longList.readInput(ROOT, fetchKit(OLD_KIT), fetchKit(NEW_KIT)));
  const e6 = (name, change, message) =>
    kase("long-list", name, async () => {
      const input = await sound6();
      green(longList.judge(input));
      red(longList.judge({ ...input, ...change(input) }), message);
    });
  e6("not-fixed", ({ long }) => ({ long: { ...long, new: long.old } }), "long-list: v3.13.0 on the long list exits 3");
  e6(
    "other-answer",
    ({ short: s }) => ({ short: { ...s, old: { status: 2, last: "another answer" } } }),
    "long-list: on the short list the kits answer differently",
  );
  e6("short", ({ short: s, long }) => ({ long: { ...long, bytes: s.bytes } }), "long-list: the lists are");
  e6("old-passes", ({ long }) => ({ long: { ...long, old: long.new } }), "long-list: v3.12.0 does not stop on the long list");
  e6(
    "gate",
    ({ long }) => ({ long: { ...long, gate: { ...long.gate, said: long.gate.said.slice(1) } } }),
    "long-list: the gate of v3.13.0 says something else on the long list",
  );

  // ---- E7 ----
  kase("gate-branch", "no-record", async () => {
    green(gateBranch.judge(await branchGate()));
    red(gateBranch.judge(await gateOn(noRecord)), `gate-branch: VIOLATION not naming ${SLUG}`);
  });
  kase("gate-branch", "signed", async () => {
    green(gateBranch.judge(await branchGate()));
    red(gateBranch.judge(await branchGate(), { signed: true }), "gate-branch: --signed wants 0 VIOLATION");
  });
  // The signature is read in the report, and a signed record with no stop is green.
  kase("gate-branch", "after-signature", async () => {
    const dir = tempDir("signed");
    mkdirSync(join(dir, RECORD), { recursive: true });
    const report = (who) => writeFileSync(join(dir, RECORD, "evidence-report.md"), `---\nverdict: PASS\nhuman_signoff:${who}\n---\n`);
    assert.equal(gateBranch.isSigned(dir), false);
    report("");
    assert.equal(gateBranch.isSigned(dir), false);
    report(" [Tên]");
    assert.equal(gateBranch.isSigned(dir), true);
    const out = await branchGate();
    green(gateBranch.judge(out.replace(/^VIOLATION.*\n/gm, ""), { signed: true }));
    red(gateBranch.judge(out, { signed: true }), "gate-branch: --signed wants 0 VIOLATION");
  });
  kase("gate-branch", "other-tag", async () => {
    const dir = await branch();
    assert.equal(ciKit(dir), NEW_KIT);
    const other = tempDir("tag");
    mkdirSync(dirname(join(other, CI)), { recursive: true });
    writeFileSync(join(other, CI), swap(readFileSync(join(dir, CI), "utf8"), CI_CHANGED.to, "KIT_TAG: v9.9.9"));
    assert.throws(() => ciKit(other), { message: "ci-tag: KIT_TAG of the gate job is v9.9.9, want v3.13.0" });
  });
  kase("gate-branch", "no-rules", async () => {
    green(gateBranch.judge(await branchGate()));
    red(gateBranch.judge((await branchGate()).replace(/rules ran=\d+/, "rules ran=0")), "gate-branch: no rules ran");
  });
  kase("gate-branch", "no-stop", async () => {
    green(gateBranch.judge(await branchGate()));
    red(gateBranch.judge((await branchGate()).replace(/^VIOLATION.*\n/gm, "")), `gate-branch: before signature wants at least 1 VIOLATION naming ${SLUG}`);
  });

  // ---- E8 ----
  // The list and the log GitHub gives for the nearest commit of main, from where this branch leaves it, whose CI run has
  // ended green: the run on main takes hours, and these breaks need a real run, not the newest one.
  const mainRun = once(() => {
    for (const sha of gitList(ROOT, "rev-list", "--first-parent", "-n", "20", BASE)) {
      const runs = ciRun.listRuns(sha).filter((r) => r.conclusion === "success");
      const { run } = ciRun.pickRun(runs, sha);
      if (!run) continue;
      console.log(`two-way: the ci-run breaks start from CI run ${run.databaseId} of main on ${short(sha)}`);
      return { sha, runs, run };
    }
    assert.fail("fixture: none of the last 20 commits of main has a green CI run");
  });
  const mainLog = once(() => ciRun.readLog(mainRun().run.databaseId));
  // That run may be older than the kit of main, so its log is read as if the gate job had run with `tag`.
  const logWith = ({ tag: name }) => mainLog().replace(/^(gate\t[^\n]*\sKIT_TAG:\s*)v\d+\.\d+\.\d+\s*$/gm, `$1${name}`);
  kase("ci-run", "in-progress", () => {
    const { sha, runs, run } = mainRun();
    assert.equal(ciRun.pickRun(runs, sha).run, run);
    red(ciRun.pickRun([{ ...run, status: "in_progress" }], sha), `ci-run: CI run ${run.databaseId} on ${short(sha)} not finished (in_progress)`, 2);
  });
  kase("ci-run", "other-workflow", () => {
    const { sha, runs, run } = mainRun();
    assert.equal(ciRun.pickRun(runs, sha).run, run);
    red(ciRun.pickRun([{ ...run, workflowName: "Deploy" }], sha), `ci-run: no CI run on ${short(sha)}`, 2);
  });
  kase("ci-run", "old-kit", () => {
    green(ciRun.judge(logWith(NEW_KIT)));
    red(ciRun.judge(logWith(OLD_KIT)), "ci-run: gate job ran with KIT_TAG v3.12.0, want v3.13.0");
  });
  kase("ci-run", "no-rules-line", () => {
    green(ciRun.judge(logWith(NEW_KIT)));
    red(ciRun.judge(logWith(NEW_KIT).replace(/^gate\t[^\n]*Z pre-merge-check: rules ran=\d[^\n]*\n/gm, "")), "ci-run: gate job printed no rules ran line");
  });
});
