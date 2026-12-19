// Two-way check of every measure of nang-kit-3-10-0: green on the sound object, red with its pinned message on a copy
// broken in exactly what the measure guards. Messages are the ones pinned in evals.yaml (one test per red direction of
// E1–E9 and E12, plus the two matrix tests).
// The kept patch (ci-kit-tag.patch) is applied by the owner, not by the machine, so until then ci-line.mjs (E3) and
// gate-branch.mjs (E8) are red on the tree. Their green direction is proven here on sound objects built from git, never
// from the working ci.yml: the sound settings of E1, the sound ci.yml of E3 and the fixtures of E8 (a), (c) come from
// the merge-base, the one pinned line of the matrix and the kept patch; the sound gate output of E8 (b), (d), (e) is the
// gate of the kit KIT_TAG names, run on the target tree — a temp worktree of HEAD with the patch applied when ci.yml
// does not carry it yet and this record's folder copied in and committed. E9 reads the real gate log of the CI run on
// the merge-base through gh (that log ran kit v3.9.0: the red side as it is; its copy with the KIT_TAG lines moved to
// v3.10.0 is the sound side). E6 and E12 break copies of real outputs of the same round: the two args files, the real
// workflow file and block of the tag, the three real gate runs and cards.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import * as ciLine from "./ci-line.mjs";
import * as ciRun from "./ci-run.mjs";
import { ciKit } from "./ci-tag.mjs";
import * as dotShape from "./dot-shape.mjs";
import * as gateBranch from "./gate-branch.mjs";
import * as gateClosure from "./gate-closure.mjs";
import * as kiemBanCai from "./kiem-ban-cai.mjs";
import * as kitDiff from "./kit-diff.mjs";
import { cacheHasRealTag, commitAll, coreRoot, fetchKit, git, mergeBase, repoRoot, runGate, saveRun, worktree } from "./kit.mjs";
import { CI_CHANGED, CI_PATCH, KIT_CHANGED, NEW_KIT, OLD_KIT, PLUGINS, SETTINGS_CHANGED, SLUG } from "./matrix.mjs";
import * as s4 from "./s4-args-same.mjs";
import * as settings from "./settings.mjs";
import * as tag from "./tag.mjs";

const ROOT = repoRoot();
const BASE = mergeBase(ROOT);
const CI = ".github/workflows/ci.yml";
const SETTINGS = ".claude/settings.json";
const CONFIG = "_acceptance/config.yaml";
const lines = (r) => [].concat(r.line);
const HEAD8 = () => git(ROOT, "rev-parse", "HEAD").slice(0, 8);

function tempRoot(files) {
  const dir = mkdtempSync(join(tmpdir(), "nk3100-copy-"));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

// Worktrees this run made; the after hook checks only these, never other runs' worktrees on the machine.
const mine = new Set();
function withWorktree(rev, fn) {
  const wt = worktree(rev);
  mine.add(wt.dir);
  mine.add(realpathSync(wt.dir));
  return Promise.resolve()
    .then(() => fn(wt.dir))
    .finally(() => wt.remove());
}

function redWith(r, prefix) {
  assert.equal(r.ok, false, `expected red, got: ${lines(r).join(" | ")}`);
  assert.ok(lines(r).some((l) => l.startsWith(prefix)), `expected a line starting «${prefix}», got: ${lines(r).join(" | ")}`);
}
const green = (r, what) => assert.equal(r.ok, true, `fixture: ${what} is not green: ${lines(r).join(" | ")}`);

after(() => {
  const listed = git(ROOT, "worktree", "list", "--porcelain")
    .split("\n")
    .filter((l) => l.startsWith("worktree "))
    .map((l) => l.slice("worktree ".length));
  assert.deepEqual(
    listed.filter((d) => mine.has(d)),
    [],
    "temp worktrees left behind",
  );
});

// --- matrix --------------------------------------------------------------------------------------------------------
test(`matrix (1): the ${KIT_CHANGED.length} changed files of matrix.mjs equal git diff --name-only v3.9.0 v3.10.0 -- plugins/ of a real fetch`, () => {
  assert.deepEqual(kitDiff.changedFiles(kitDiff.kitPair()), [...KIT_CHANGED].sort());
});

test("matrix (2): each file of the matrix has exactly one row in the «Ma trận tệp đổi» table of contract.md", () => {
  const rows = kitDiff.contractRows(readFileSync(join(ROOT, "_acceptance", SLUG, "contract.md"), "utf8"));
  assert.equal(kitDiff.judgeContractRows(rows), null, "fixture: the real table does not match the matrix");
  assert.equal(kitDiff.judgeContractRows(rows.filter((r) => r !== "dispatch/scripts/tho.mjs")), "matrix: dispatch/scripts/tho.mjs has no row in the contract");
  assert.equal(kitDiff.judgeContractRows([...rows, "dispatch/scripts/gop.mjs"]), "matrix: contract row dispatch/scripts/gop.mjs is not in the matrix");
});

// --- E1 settings ---------------------------------------------------------------------------------------------------
const baseSettings = () => git(ROOT, "show", `${BASE}:${SETTINGS}`);
const market = () => settings.kitMarketplace(fetchKit(NEW_KIT));
// The sound settings: the file of the merge-base with the one pinned line moved, green against that merge-base.
function soundSettings() {
  const text = baseSettings().replace(SETTINGS_CHANGED.from, SETTINGS_CHANGED.to);
  assert.notEqual(text, baseSettings(), "fixture: the ref line not found in the settings of the merge-base");
  green(settings.judge(text, baseSettings(), market()), "the sound settings");
  return text;
}
const editSettings = (edit) => {
  const s = JSON.parse(soundSettings());
  edit(s);
  return `${JSON.stringify(s, null, 2)}\n`;
};

test("E1 settings (a): red on the settings of the merge-base", () => {
  soundSettings();
  redWith(settings.judge(baseSettings(), baseSettings(), market()), "settings: marketplace not pinned to v3.10.0");
});

test("E1 settings (b): red when a second line changes", () => {
  const text = editSettings((s) => {
    s.enabledPlugins["design@knowledge-work-plugins"] = !s.enabledPlugins["design@knowledge-work-plugins"];
  });
  redWith(settings.judge(text, baseSettings(), market()), "settings: differs from origin/main in 2 lines");
});

test("E1 settings (c): red when a plugin of the kit is turned off", () => {
  const text = editSettings((s) => {
    s.enabledPlugins["knowledge@delivery-loop"] = false;
  });
  redWith(settings.judge(text, baseSettings(), market()), "settings: plugins on differ from the kit v3.10.0 marketplace");
});

// --- E2 tag --------------------------------------------------------------------------------------------------------
let tagGreen = null;
const tagSound = async () => green((tagGreen ??= await tag.measure()), "tag.mjs on the real tag");

test("E2 tag (a): red when the tag peels to another commit", async () => {
  await tagSound();
  redWith(tag.judge({ peeled: OLD_KIT.sha, kitDir: fetchKit(NEW_KIT) }), "tag: v3.10.0 on phanlemanh/delivery-loop is ed50752f, want 526cad2b");
});

test("E2 tag (b): red on the plugin versions of v3.9.0", async () => {
  await tagSound();
  redWith(tag.judge({ peeled: NEW_KIT.sha, kitDir: fetchKit(OLD_KIT) }), "tag: acceptance-gate is 3.9.0, want 3.10.0");
});

test("E2 tag (c): red when the marketplace of the tag lacks a plugin", async () => {
  await tagSound();
  const kitDir = fetchKit(NEW_KIT);
  const read = (rel) => readFileSync(join(kitDir, rel), "utf8");
  const plugins = Object.fromEntries(PLUGINS.map((p) => [`plugins/${p}/.claude-plugin/plugin.json`, read(`plugins/${p}/.claude-plugin/plugin.json`)]));
  const m = JSON.parse(read(".claude-plugin/marketplace.json"));
  green(tag.judge({ peeled: NEW_KIT.sha, kitDir: tempRoot({ ...plugins, ".claude-plugin/marketplace.json": JSON.stringify(m) }) }), "the copied marketplace");
  const lacking = { ...m, plugins: m.plugins.filter((p) => p.name !== "knowledge") };
  assert.equal(lacking.plugins.length, m.plugins.length - 1, "fixture: knowledge not in the marketplace of the tag");
  const dir = tempRoot({ ...plugins, ".claude-plugin/marketplace.json": JSON.stringify(lacking) });
  redWith(tag.judge({ peeled: NEW_KIT.sha, kitDir: dir }), "tag: marketplace of v3.10.0 lacks knowledge");
});

// --- E3 ci-line ----------------------------------------------------------------------------------------------------
const baseCi = () => `${git(ROOT, "show", `${BASE}:${CI}`)}\n`;
const patchText = () => readFileSync(join(ROOT, CI_PATCH), "utf8");
// The sound ci.yml: the file of the merge-base with the one pinned line moved, green against that merge-base and the
// kept patch — the ci.yml of HEAD once the owner applies the patch.
function soundCi() {
  const text = baseCi().replace(CI_CHANGED.from, CI_CHANGED.to);
  assert.notEqual(text, baseCi(), "fixture: the KIT_TAG line not found in the ci.yml of the merge-base");
  green(ciLine.judge(text, baseCi(), patchText()), "the sound ci.yml");
  return text;
}

test("E3 ci-line (a): red on the ci.yml of the merge-base", () => {
  soundCi();
  redWith(ciLine.judge(baseCi(), baseCi(), patchText()), "ci-line: KIT_TAG of the gate job is v3.9.0, want v3.10.0");
});

test("E3 ci-line (b): red when a second line of ci.yml changes", () => {
  const sound = soundCi();
  const broken = sound.replace("runs-on: ubuntu-24.04", "runs-on: ubuntu-latest");
  assert.notEqual(broken, sound, "fixture: runs-on not found");
  redWith(ciLine.judge(broken, baseCi(), patchText()), "ci-line: ci.yml differs from origin/main in 2 lines");
});

test("E3 ci-line (c): red when the kept patch gives another tag", () => {
  const broken = patchText().replace("+      KIT_TAG: v3.10.0", "+      KIT_TAG: v3.10.1");
  assert.notEqual(broken, patchText(), "fixture: the + line of the patch not found");
  redWith(ciLine.judge(soundCi(), baseCi(), broken), "ci-line: ci-kit-tag.patch does not give the ci.yml of HEAD");
});

// --- E4 kiem-ban-cai -----------------------------------------------------------------------------------------------
let installRun = null;
// The real install check of the tag, run once; green is the fixture of (b) and (c).
function realInstall() {
  installRun ??= kiemBanCai.run(kiemBanCai.fetchKitWithTag(NEW_KIT));
  green(kiemBanCai.judge(installRun), "the real install check");
  return installRun;
}
const lastLine = (r) => r.out.trimEnd().split("\n").pop();
const withLast = (r, last) => ({ status: r.status, out: `${r.out.trimEnd().split("\n").slice(0, -1).join("\n")}\n${last}\n` });
const countOf = (r) => Number(lastLine(r).match(/ĐẠT (\d+)\//)[1]);

test("E4 kiem-ban-cai (a): red when the install source is the tree of v3.9.0", () => {
  realInstall();
  redWith(
    kiemBanCai.judge(kiemBanCai.run(kiemBanCai.fetchKitWithTag(NEW_KIT), ["--nguon-cai", fetchKit(OLD_KIT)])),
    "kiem-ban-cai: kiem-ban-cai.mjs of v3.10.0 --ref v3.10.0 exit 1",
  );
});

test("E4 kiem-ban-cai (b): red when the summary passes n-1 of n checks", () => {
  const r = realInstall();
  const n = countOf(r);
  const broken = withLast(r, lastLine(r).replace(`ĐẠT ${n}/${n}`, `ĐẠT ${n - 1}/${n}`));
  redWith(kiemBanCai.judge(broken), `kiem-ban-cai: passed ${n - 1} of ${n} checks`);
});

test("E4 kiem-ban-cai (c): red when the summary counts no check", () => {
  const r = realInstall();
  const n = countOf(r);
  redWith(kiemBanCai.judge(withLast(r, lastLine(r).replace(`ĐẠT ${n}/${n}`, "ĐẠT 0/0"))), "kiem-ban-cai: passed 0 checks, want at least 1");
});

test("E4 kiem-ban-cai (d): the kit cache does not reuse a locally made tag at the pinned commit", () => {
  // The cache rule the measures share: a fetch holding the tag GitHub serves is reused; a copy whose tag was made
  // locally at the same commit is not, so it is fetched again.
  assert.equal(cacheHasRealTag(kiemBanCai.fetchKitWithTag(NEW_KIT), NEW_KIT), true, "cache rule: the fetch of the real tag is not reused");
  const forged = mkdtempSync(join(tmpdir(), "nk3100-forged-"));
  git(forged, "init", "-q");
  git(forged, "fetch", "-q", "--depth", "1", NEW_KIT.url, NEW_KIT.sha);
  git(forged, "tag", NEW_KIT.tag, NEW_KIT.sha);
  assert.equal(git(forged, "rev-parse", `${NEW_KIT.tag}^{commit}`), NEW_KIT.sha, "fixture: the forged tag does not peel to the pinned commit");
  assert.equal(cacheHasRealTag(forged, NEW_KIT), false, "cache rule: a locally made tag at the pinned commit is reused as if it were the real tag");
});

// --- E5 kit-diff ---------------------------------------------------------------------------------------------------
let kitInput = null;
function kitDiffInput() {
  kitInput ??= kitDiff.readInput(ROOT);
  green(kitDiff.judge(kitInput), "kit-diff on the real input");
  return kitInput;
}
const copyEntry = (input, src) => {
  const c = input.copies.find((x) => x.src === src);
  assert.ok(c, `fixture: ${src} not in the real copy list`);
  return c;
};

test("E5 kit-diff (a): red when the changed files are not the matrix's", () => {
  const input = kitDiffInput();
  const changed = input.changed.filter((f) => f !== "plugins/dispatch/scripts/may-phu.mjs");
  assert.equal(changed.length, input.changed.length - 1, "fixture: may-phu.mjs not among the changed files");
  redWith(kitDiff.judge({ ...input, changed }), "kit-diff: changed files differ from the matrix");
});

test("E5 kit-diff (b): red when acceptance-gate changes a file outside the three of the matrix", () => {
  const input = kitDiffInput();
  const changed = [...input.changed, `${NEW_KIT.core}/scripts/pre-merge-check.sh`].sort();
  redWith(kitDiff.judge({ ...input, changed }), "kit-diff: acceptance-gate changes outside the 3 files of the matrix: scripts/pre-merge-check.sh");
});

test("E5 kit-diff (c): red when the config declares tin_hieu under a key", () => {
  const input = kitDiffInput();
  const configText = input.configText.replace(/^feature_loop:\s*$/m, "feature_loop:\n  tin_hieu:\n    nguon: docs/tin-hieu");
  assert.notEqual(configText, input.configText, "fixture: feature_loop: block not found in the config");
  redWith(kitDiff.judge({ ...input, configText }), "kit-diff: _acceptance/config.yaml declares tin_hieu");
});

test("E5 kit-diff (d): red when a mailbox file loses its only-if-declared label", () => {
  const input = kitDiffInput();
  const f = "scripts/hop-thu/hinh-dang.mjs";
  assert.equal(copyEntry(input, f).only, "tin_hieu", "fixture: the real entry is not only-if-declared: tin_hieu");
  const copies = input.copies.map((c) => (c.src === f ? { ...c, only: null, raw: c.raw.replace(/ \[only-if-declared: tin_hieu\]$/, "") } : c));
  redWith(kitDiff.judge({ ...input, copies }), `kit-diff: ${f} is not only-if-declared: tin_hieu in INIT-CI-COPY-LIST`);
});

test("E5 kit-diff (e): red when the tree carries a copy of a mailbox file", () => {
  const input = kitDiffInput();
  const dest = copyEntry(input, "scripts/hop-thu/hinh-dang.mjs").dest;
  const repoFiles = new Set([...input.repoFiles, dest]);
  redWith(kitDiff.judge({ ...input, repoFiles }), "kit-diff: repo carries a copy of scripts/hop-thu/hinh-dang.mjs from INIT-CI-COPY-LIST");
});

test("E5 kit-diff (f): red when the gate job fetches the kit by branch, not by tag", () => {
  const input = kitDiffInput();
  const ciText = input.ciText.replace('"refs/tags/$KIT_TAG"', "refs/heads/main");
  assert.notEqual(ciText, input.ciText, "fixture: refs/tags/$KIT_TAG not found in ci.yml");
  redWith(kitDiff.judge({ ...input, ciText }), "kit-diff: the gate job does not fetch the kit by refs/tags/$KIT_TAG");
});

test("E5 kit-diff (g): red when an executor runs a file outside the core's scripts and lib", () => {
  const input = kitDiffInput();
  const broken = input.configText.replace("scripts/design-floor-s4.mjs", "commands/signoff.md");
  assert.notEqual(broken, input.configText, "fixture: design.floor script not found");
  redWith(
    kitDiff.judge({ ...input, executors: kitDiff.kitExecutors(broken) }),
    "kit-diff: executor design.floor runs commands/signoff.md, outside acceptance-gate/scripts and lib",
  );
});

test("E5 kit-diff (h): red when the copy list of v3.9.0 differs by one line", () => {
  const input = kitDiffInput();
  const oldCopies = input.oldCopies.map((c, i) => (i === 0 ? { ...c, raw: `${c.raw} ` } : c));
  redWith(kitDiff.judge({ ...input, oldCopies }), "kit-diff: INIT-CI-COPY-LIST of v3.10.0 is not the list of v3.9.0");
});

test("E5 kit-diff (i): red when the copy list of v3.10.0 gains an entry", () => {
  const input = kitDiffInput();
  const extra = { src: "scripts/vung-phu-kho.cjs", dest: "scripts/vung-phu-kho.cjs", only: null, raw: "- `${CLAUDE_PLUGIN_ROOT}/scripts/vung-phu-kho.cjs` → `scripts/`" };
  redWith(kitDiff.judge({ ...input, copies: [...input.copies, extra] }), `kit-diff: INIT-CI-COPY-LIST has ${input.copies.length + 1} entries, want ${input.copies.length}`);
});

// --- E12 gate-closure ----------------------------------------------------------------------------------------------
let closure = null;
// The three real runs (gate and card) of this round, made once.
function closureRuns() {
  closure ??= gateClosure.runAll(ROOT);
  green(gateClosure.judge(closure), "the three real gate runs");
  return closure;
}
const withRun = (runs, k, patch) => ({ ...runs, [k]: { ...runs[k], ...patch } });

test("E12 gate-closure (a): red when the core-only run loses an OK line", () => {
  const runs = closureRuns();
  const out = runs.coreOnly.out.replace(/^OK \[[^\n]*\n/m, "");
  assert.notEqual(out, runs.coreOnly.out, "fixture: the core-only run has no OK line");
  redWith(gateClosure.judge(withRun(runs, "coreOnly", { out })), "gate-closure: verdict lines differ between v3.10.0 full and v3.10.0 core-only");
});

test("E12 gate-closure (b): red when the v3.10.0 full run gains a VIOLATION line", () => {
  const runs = closureRuns();
  const out = `${runs.newFull.out}\nVIOLATION [${SLUG}]: a reason only one kit prints`;
  redWith(gateClosure.judge(withRun(runs, "newFull", { out })), "gate-closure: verdict lines differ between v3.9.0 full and v3.10.0 full");
});

test("E12 gate-closure (c): red when one run ran no rules", () => {
  const runs = closureRuns();
  const out = runs.coreOnly.out.replace(/^pre-merge-check: rules ran=\d+/m, "pre-merge-check: rules ran=0");
  assert.notEqual(out, runs.coreOnly.out, "fixture: rules ran line not found");
  redWith(gateClosure.judge(withRun(runs, "coreOnly", { out })), "gate-closure: kit v3.10.0 core-only ran no rules");
});

test("E12 gate-closure (d): red when the core-only card gains a byte", () => {
  const runs = closureRuns();
  const card = { ...runs.coreOnly.card, html: `${runs.coreOnly.card.html} ` };
  redWith(gateClosure.judge(withRun(runs, "coreOnly", { card })), "gate-closure: gate card of nang-kit-3-10-0 differs between v3.10.0 full and v3.10.0 core-only");
});

test("E12 gate-closure (e): red when the core-only gate reads ../dispatch/scripts/hinh-dang.mjs", () => {
  const runs = closureRuns();
  const read = `node --input-type=module -e 'await import(process.argv[1])' "$HERE/../../dispatch/scripts/hinh-dang.mjs" || exit 2`;
  // The same command reads the file in the whole kit and fails in the core-only copy.
  const at = (core) => spawnSync("bash", ["-c", read], { env: { ...process.env, HERE: join(core, "scripts") } }).status;
  assert.equal(at(coreRoot(NEW_KIT, fetchKit(NEW_KIT))), 0, "fixture: the read fails in the whole kit v3.10.0");
  const made = gateClosure.makeCoreOnly();
  try {
    assert.notEqual(at(made.core), 0, "fixture: the read does not fail in the core-only copy");
    const script = join(made.core, "scripts/pre-merge-check.sh");
    const text = readFileSync(script, "utf8");
    const broken = text.replace(/^(HERE="\$\(cd "\$\(dirname "\$0"\)" && pwd\)"\n)/m, `$1${read}\n`);
    assert.notEqual(broken, text, "fixture: the HERE= line of pre-merge-check.sh not found");
    writeFileSync(script, broken);
    const out = runGate(made.core, ROOT, ["--base", "origin/main"]).out;
    redWith(gateClosure.judge(withRun(runs, "coreOnly", { out })), "gate-closure: verdict lines differ between v3.10.0 full and v3.10.0 core-only");
  } finally {
    made.remove();
  }
});

// --- E6 s4-args-same -----------------------------------------------------------------------------------------------
let argRuns = null;
// The two real args files of this round, made once.
function realArgs() {
  if (argRuns === null) {
    const outside = s4.outsideRuns(ROOT);
    assert.equal(outside.dong.startsWith("{"), false, "fixture: the out-of-batch clone is a worker of a dãy");
    argRuns = outside.runs;
  }
  green(s4.judgeArgs(argRuns), "the two real args files");
  return argRuns;
}
const editNew = (runs, edit) => {
  const a = JSON.parse(runs.new.text);
  edit(a);
  return { ...runs, new: { ...runs.new, text: JSON.stringify(a) } };
};
let wf = null;
// The real workflow files of both tags and the real block of v3.10.0, green on the real args.
function realWorkflow() {
  wf ??= s4.workflowTexts();
  const block = s4.cutBlock(wf.newText);
  const args = JSON.parse(realArgs().new.text);
  green(s4.judgeWorkflow({ ...wf, block, args }), "the real MAY-PHU-S4 block");
  return { ...wf, block, args };
}
const MAY_PHU = { boc: "node '/x/dispatch/scripts/may-phu.mjs' --xuat-xu --", may: "Mini M6", khe: "phu" };

test("E6 s4-args-same (a): red when the v3.10.0 args carry mayPhuS4", () => {
  const runs = editNew(realArgs(), (a) => {
    a.mayPhuS4 = MAY_PHU;
  });
  redWith(s4.judgeArgs(runs), "s4-args-same: v3.10.0 args carry mayPhuS4");
});

test("E6 s4-args-same (b): red when a key that does not move differs (suiteCommands one command short)", () => {
  const runs = editNew(realArgs(), (a) => {
    assert.ok(a.suiteCommands.length > 1, "fixture: the real args have fewer than 2 suite commands");
    a.suiteCommands = a.suiteCommands.slice(1);
  });
  redWith(s4.judgeArgs(runs), "s4-args-same: args differ at suiteCommands");
});

test("E6 s4-args-same (c): red when one side exits non-zero", () => {
  const runs = realArgs();
  redWith(s4.judgeArgs({ ...runs, new: { status: 2, text: "", err: "" } }), "s4-args-same: s4-args.mjs of v3.10.0 exit 2");
});

test("E6 s4-args-same (d): red when the block's diMayPhu is always true", () => {
  const w = realWorkflow();
  // Positive control: the real block with mayPhuS4 in the args does wrap the first suite command.
  assert.match(s4.judgeBlock(w.block, { ...w.args, mayPhuS4: MAY_PHU }) ?? "", /^s4-args-same: MAY-PHU-S4 wraps /, "fixture: the real block does not wrap with mayPhuS4");
  const block = w.block.replace(/^const diMayPhu = cmd => .*$/m, "const diMayPhu = cmd => true");
  assert.notEqual(block, w.block, "fixture: the diMayPhu line not found in the block");
  redWith(s4.judgeWorkflow({ ...w, block }), `s4-args-same: MAY-PHU-S4 wraps ${w.args.suiteCommands[0]} without mayPhuS4`);
  assert.equal(w.args.suiteCommands[0], "make check", "fixture: the first suite command of the args is not make check");
});

test("E6 s4-args-same (e): red when the block's mayChayCua adds may_chay without the args", () => {
  const w = realWorkflow();
  const block = w.block.replace("if (!diMayPhu(m.cmd)) return {}", "if (false) return {}");
  assert.notEqual(block, w.block, "fixture: the mayChayCua guard not found in the block");
  redWith(s4.judgeWorkflow({ ...w, block }), "s4-args-same: MAY-PHU-S4 adds may_chay without mayPhuS4");
});

test("E6 s4-args-same (f): red when the v3.10.0 file changes a line outside the block", () => {
  const w = realWorkflow();
  const newText = w.newText.replace("const SUITE_SET = new Set(args.suiteCommands || []);", "const SUITE_SET = new Set(args.suiteCommands || []);\n// one more line");
  assert.notEqual(newText, w.newText, "fixture: the SUITE_SET line not found");
  redWith(s4.judgeWorkflow({ ...w, newText }), "s4-args-same: acceptance-verify.js changes outside the MAY-PHU-S4 block");
});

// --- E7 dot-shape --------------------------------------------------------------------------------------------------
let dotsSound = null;
async function realDots() {
  dotsSound ??= await dotShape.readDots(ROOT);
  green(dotShape.judge(dotsSound), "the real dot packages");
  return dotsSound;
}
const STUDIO = "docs/plan/dot-studio/dieu-phoi.config.json";
const pkgOf = (file) => JSON.parse(readFileSync(join(ROOT, file), "utf8"));
function studioAsList() {
  const pkg = pkgOf(STUDIO);
  assert.ok(pkg.may_phu && !Array.isArray(pkg.may_phu), "fixture: dot-studio has no single may_phu machine");
  return JSON.stringify({ ...pkg, may_phu: [{ ...pkg.may_phu, loai: ["s4"] }] });
}

test("E7 dot-shape (a): red when the first dot package gains an unknown key", async () => {
  const [first] = await realDots();
  const dots = await dotShape.readDots(ROOT, { texts: { [first.file]: JSON.stringify({ ...pkgOf(first.file), khoa_la: 1 }) } });
  redWith(dotShape.judge(dots), `dot-shape: ${first.file} fails the config check of dispatch v3.9.0`);
  assert.equal(first.file, "docs/plan/dot-macbook/dieu-phoi.config.json", "fixture: the first dot package is not dot-macbook");
});

test("E7 dot-shape (b): red when dot-studio declares may_phu as a list with loai (v3.10.0 takes it, v3.9.0 refuses)", async () => {
  await realDots();
  const dots = await dotShape.readDots(ROOT, { texts: { [STUDIO]: studioAsList() } });
  const d = dots.find((x) => x.file === STUDIO);
  assert.equal(d.new.ok, true, `fixture: dispatch v3.10.0 refuses the list: ${d.new.err}`);
  assert.equal(d.old.ok, false, "fixture: dispatch v3.9.0 takes the list");
  redWith(dotShape.judge(dots), `dot-shape: ${STUDIO} fails the config check of dispatch v3.9.0`);
});

test("E7 dot-shape (c): red when the same package passes a check that always passes", async () => {
  await realDots();
  const pass = () => ({ ok: true });
  const dots = await dotShape.readDots(ROOT, { texts: { [STUDIO]: studioAsList() }, checks: { old: pass, new: pass } });
  redWith(dotShape.judge(dots), `dot-shape: ${STUDIO} declares may_phu as a list`);
});

test("E7 dot-shape (d): red when the tree has no dot package", async () => {
  await realDots();
  redWith(dotShape.judge(await dotShape.readDots(tempRoot({ [CONFIG]: "schema_version: 1\n" }))), "dot-shape: no dot package under docs/plan, want at least 1");
});

// --- E8 gate-branch ------------------------------------------------------------------------------------------------
// The target tree: a worktree of HEAD with the kept patch applied when ci.yml does not carry it yet, and this record's
// folder as it stands copied in, committed. The gate of the kit KIT_TAG names runs on it against the merge-base.
let headGate = null;
async function headGateOut() {
  if (headGate === null) {
    await withWorktree("HEAD", async (dir) => {
      if (spawnSync("git", ["-C", dir, "apply", "--check", join(ROOT, CI_PATCH)]).status === 0) execFileSync("git", ["-C", dir, "apply", join(ROOT, CI_PATCH)]);
      cpSync(join(ROOT, "_acceptance", SLUG), join(dir, "_acceptance", SLUG), { recursive: true });
      if (git(dir, "status", "--porcelain")) commitAll(dir, "chore: probe the target tree of the record");
      const kit = ciKit(dir);
      headGate = runGate(coreRoot(kit, fetchKit(kit)), dir, ["--base", BASE]).out;
      saveRun("two-way-gate-target-tree.txt", headGate);
    });
  }
  green(gateBranch.judge(headGate), "the unsigned gate output of the target tree");
  return headGate;
}

test("E8 gate-branch (a): red on the merge-base + the two pins without a record", async () => {
  await withWorktree(BASE, async (dir) => {
    execFileSync("git", ["-C", dir, "apply", join(ROOT, CI_PATCH)]);
    const file = join(dir, SETTINGS);
    writeFileSync(file, readFileSync(file, "utf8").replace(SETTINGS_CHANGED.from, SETTINGS_CHANGED.to));
    assert.equal(git(dir, "diff", "--name-only").split("\n").sort().join(","), [SETTINGS, CI].sort().join(","), "fixture: the two pins did not both change");
    commitAll(dir, "chore: probe the pins without a record");
    redWith(await gateBranch.measure({ root: dir, base: BASE, save: false }), `gate-branch: VIOLATION not naming ${SLUG}`);
  });
});

test("E8 gate-branch (b): --signed is red on the target tree's gate output while this record is unsigned", async () => {
  redWith(gateBranch.judge(await headGateOut(), { signed: true }), "gate-branch: --signed wants 0 VIOLATION");
});

test("E8 gate-branch (c): red when ci.yml names a kit tag outside the matrix", () => {
  const sound = soundCi();
  const broken = sound.replace(/KIT_TAG: v3\.10\.0/, "KIT_TAG: v9.9.9");
  assert.notEqual(broken, sound, "fixture: KIT_TAG v3.10.0 not found");
  assert.equal(ciKit(tempRoot({ [CI]: sound })), NEW_KIT, "fixture: the sound ci.yml does not name the kit of the matrix");
  assert.throws(() => ciKit(tempRoot({ [CI]: broken })), /^Error: ci-tag: KIT_TAG of the gate job is v9\.9\.9, want v3\.10\.0$/);
});

test("E8 gate-branch (d): red when the gate ran no rules", async () => {
  const out = await headGateOut();
  const broken = out.replace(/^pre-merge-check: rules ran=\d+/m, "pre-merge-check: rules ran=0");
  assert.notEqual(broken, out, "fixture: rules ran line not found");
  redWith(gateBranch.judge(broken), "gate-branch: no rules ran");
});

test("E8 gate-branch (e): red before signature when no stop names this record", async () => {
  const out = await headGateOut();
  const none = out
    .split("\n")
    .filter((l) => !l.startsWith("VIOLATION"))
    .join("\n");
  assert.notEqual(none, out, "fixture: the real unsigned output has no VIOLATION line");
  redWith(gateBranch.judge(none), `gate-branch: before signature wants at least 1 VIOLATION naming ${SLUG}`);
});

// --- E9 ci-run -----------------------------------------------------------------------------------------------------
// Which run is read is a pure function of the list `gh run list --commit` returns. The rows are the real list gh gives
// for the merge-base (kept in .acceptance-runs/), each case editing only the fields it tries.
const RUN_FIELDS = "databaseId,workflowName,headSha,status,event,createdAt,attempt";
let baseRuns = null;
function realRuns() {
  if (baseRuns === null) {
    const out = execFileSync("gh", ["run", "list", "--commit", BASE, "--json", RUN_FIELDS], { cwd: ROOT, encoding: "utf8" });
    saveRun("gh-run-list-merge-base.json", out);
    baseRuns = JSON.parse(out);
  }
  return baseRuns;
}
const ciRow = () => {
  const row = realRuns().find((r) => r.workflowName === "CI" && r.status === "completed");
  assert.ok(row, `fixture: no completed CI run in the real list of ${BASE.slice(0, 8)}`);
  return row;
};
const onSha = (rows) => (sha) => ciRun.pickRun(rows.map((r) => ({ ...r, headSha: sha })), sha);

test("E9 ci-run (a): no CI run when the commit has only runs of another workflow", () => {
  const ci = ciRow();
  assert.equal(onSha([ci])(BASE).databaseId, ci.databaseId, "fixture: the real CI row is not picked");
  const others = realRuns().filter((r) => r.workflowName !== "CI");
  assert.ok(others.length > 0, "fixture: the real list has no run of another workflow");
  assert.deepEqual(ciRun.readLog(ROOT, onSha(others)), { code: 2, line: `ci-run: no CI run on ${HEAD8()}` });
});

test("E9 ci-run (b): a CI run still in progress stops with its own line", () => {
  const ci = ciRow();
  const rerun = { ...ci, attempt: (ci.attempt ?? 1) + 1, status: "in_progress" };
  assert.deepEqual(ciRun.readLog(ROOT, onSha([rerun])), { code: 2, line: `ci-run: CI run ${ci.databaseId} on ${HEAD8()} not finished (in_progress)` });
});

let baseLog = null;
// The gate log of the completed CI run on the merge-base (a push to main), read once through gh.
function baseCiLog() {
  if (baseLog === null) {
    const run = ciRun.findRun(BASE);
    assert.ok(run && run.status === "completed", `fixture: no completed CI run on the merge-base ${BASE.slice(0, 8)}`);
    baseLog = execFileSync("gh", ["run", "view", String(run.databaseId), "--log"], { cwd: ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  }
  return baseLog;
}
const movedTo = (log, t) => log.replace(/^(gate\t[^\n]*\s+KIT_TAG:\s*)v3\.9\.0\s*$/gm, `$1${t}`);

test("E9 ci-run (c): red on the real gate log of the merge-base, which ran KIT_TAG v3.9.0", () => {
  const log = baseCiLog();
  const sound = movedTo(log, NEW_KIT.tag);
  assert.notEqual(sound, log, "fixture: the merge-base log prints no KIT_TAG v3.9.0 line");
  green(ciRun.judge(sound), "the moved log");
  redWith(ciRun.judge(log), `ci-run: gate job ran with KIT_TAG ${OLD_KIT.tag}, want ${NEW_KIT.tag}`);
});

test("E9 ci-run (d): red when the gate log prints no rules ran line", () => {
  const sound = movedTo(baseCiLog(), NEW_KIT.tag);
  const broken = sound
    .split("\n")
    .filter((l) => !/pre-merge-check: rules ran=\d/.test(l) || !l.startsWith("gate\t") || /grep/.test(l))
    .join("\n");
  assert.notEqual(broken, sound, "fixture: the log has no rules ran line");
  redWith(ciRun.judge(broken), "ci-run: gate job printed no rules ran line");
});
