// Two-way check of every measure of nang-kit-3-8-0: green on the sound object, red with its pinned message on a copy
// broken in exactly what the measure guards. Messages are the ones pinned in evals.yaml.
// The kept patch (ci-kit-tag.patch) is applied by the owner, not by the machine, so on today's tree ci-line.mjs (E3) and
// gate-branch.mjs (E8) are red. Their green direction is proven here on sound objects built from git, never from the
// working ci.yml: the sound ci.yml of E3 and the fixtures of E8 (a), (c) come from the merge-base, the one pinned line
// of the matrix and the kept patch; the sound gate output of E8 (b), (d), (e) is the gate of the kit named by KIT_TAG
// run on the target tree — a temp worktree of HEAD with the patch applied when ci.yml does not carry it yet and this
// record's folder copied in and committed. So no test here waits for the patch. Tree-dependent: E8 (b), (d), (e) read
// the gate's verdict on this record as it stands (its contract status and files), so they move with the record; E6 (c)
// runs both kits on HEAD. E11 (ci-run) is declared not-run in evals.yaml (the CI run of the branch head exists only after
// the push, which comes after grading): only its pure tests (c), (d) are kept, the two that read a real CI log through gh
// are dropped.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import * as ciLine from "./ci-line.mjs";
import * as ciRun from "./ci-run.mjs";
import { ciKit } from "./ci-tag.mjs";
import * as dotAndScope from "./dot-and-scope.mjs";
import * as gateBranch from "./gate-branch.mjs";
import * as gateControl from "./gate-control.mjs";
import * as kiemBanCai from "./kiem-ban-cai.mjs";
import * as keyReads from "./key-reads.mjs";
import * as keysKiem from "./keys-kiem.mjs";
import * as kitDiff from "./kit-diff.mjs";
import { cacheHasRealTag, commitAll, coreRoot, fetchKit, git, mergeBase, repoRoot, runGate, worktree } from "./kit.mjs";
import {
  CI_CHANGED,
  CI_LAYER_RECOPY,
  CI_PATCH,
  CI_READER,
  KEPT_OPT_IN_KEYS,
  KIEM_BAN_CAI,
  KIT_CHANGED,
  NEW_KIT,
  NEW_OPT_IN_KEYS,
  OLD_KIT,
  PRE_PUSH_READER,
  REPIN_SCOPE_READER,
  SCOPE_CHECK,
  SETTINGS_CHANGED,
  SLUG,
} from "./matrix.mjs";
import * as settings from "./settings.mjs";
import * as signedCards from "./signed-cards.mjs";
import * as tag from "./tag.mjs";

const ROOT = repoRoot();
const BASE = mergeBase(ROOT);
const CI = ".github/workflows/ci.yml";
const SETTINGS = ".claude/settings.json";
const lines = (r) => [].concat(r.line);

const green = new Map();
async function greenOnce(name, fn) {
  if (!green.has(name)) green.set(name, await fn());
  const r = green.get(name);
  assert.equal(r.ok, true, `${name} not green on HEAD: ${lines(r).join(" | ")}`);
}

function tempRoot(files) {
  const dir = mkdtempSync(join(tmpdir(), "nk380-copy-"));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

// A temp root that is a git repo with `files` added, for measures that list files with git.
function tempGit(files) {
  const dir = tempRoot(files);
  git(dir, "init", "-q");
  git(dir, "add", "-A");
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
  assert.ok(
    lines(r).some((l) => l.startsWith(prefix)),
    `expected a line starting «${prefix}», got: ${lines(r).join(" | ")}`,
  );
}

after(() => {
  const listed = git(ROOT, "worktree", "list", "--porcelain")
    .split("\n")
    .filter((l) => l.startsWith("worktree "))
    .map((l) => l.slice("worktree ".length));
  const left = listed.filter((d) => mine.has(d));
  assert.deepEqual(left, [], "temp worktrees left behind");
});

// --- matrix --------------------------------------------------------------------------------------------------------
test(`matrix: the ${KIT_CHANGED.length} changed files of matrix.mjs equal git diff --name-only v3.7.0 v3.8.0 -- plugins/ of a real fetch`, () => {
  assert.deepEqual(kitDiff.changedFiles(kitDiff.kitPair()), [...KIT_CHANGED].sort());
});

// --- E1 settings ---------------------------------------------------------------------------------------------------
const baseSettings = () => git(ROOT, "show", `${BASE}:${SETTINGS}`);
const market = () => settings.kitMarketplace(fetchKit(NEW_KIT));
// The sound settings: the file of the merge-base with the one pinned line moved, green against that merge-base.
function soundSettings() {
  const text = baseSettings().replace(SETTINGS_CHANGED.from, SETTINGS_CHANGED.to);
  assert.notEqual(text, baseSettings(), "fixture: the ref line not found in the settings of the merge-base");
  const r = settings.judge(text, baseSettings(), market());
  assert.equal(r.ok, true, `fixture: the sound settings are not green: ${lines(r).join(" | ")}`);
  return text;
}

test("E1 settings (a): red on the settings of the merge-base", () => {
  soundSettings();
  redWith(settings.judge(baseSettings(), baseSettings(), market()), "settings: marketplace not pinned to v3.8.0");
});

test("E1 settings (b): red when a second line changes", () => {
  const s = JSON.parse(soundSettings());
  s.enabledPlugins["superpowers@claude-plugins-official"] = false;
  redWith(settings.judge(`${JSON.stringify(s, null, 2)}\n`, baseSettings(), market()), "settings: differs from origin/main in 2 lines");
});

test("E1 settings (c): red when the kit marketplace does not list the six plugins of the matrix", () => {
  const sound = soundSettings();
  const m = market();
  assert.equal(m.plugins.length, 6, "fixture: the real marketplace does not list six plugins");
  redWith(
    settings.judge(sound, baseSettings(), { ...m, plugins: [...m.plugins, "extra-plugin"].sort() }),
    "settings: kit marketplace lists 7 plugins",
  );
  redWith(settings.judge(sound, baseSettings(), { ...m, plugins: [] }), "settings: kit marketplace lists 0 plugins");
});

// --- E2 tag --------------------------------------------------------------------------------------------------------
test("E2 tag (a): red when the tag peels to another commit", async () => {
  await greenOnce("tag", () => tag.measure());
  redWith(
    tag.judge({ peeled: OLD_KIT.sha, kitDir: fetchKit(NEW_KIT) }),
    "tag: v3.8.0 on phanlemanh/delivery-loop is b80a7fe3, want 5c653064",
  );
});

test("E2 tag (d): red when the tag is absent from the kit repo", async () => {
  await greenOnce("tag", () => tag.measure());
  redWith(tag.judge({ peeled: null, kitDir: fetchKit(NEW_KIT) }), "tag: v3.8.0 on phanlemanh/delivery-loop is missing, want 5c653064");
});

test("E2 tag (b): red on the plugin versions of v3.7.0", async () => {
  await greenOnce("tag", () => tag.measure());
  redWith(tag.judge({ peeled: NEW_KIT.sha, kitDir: fetchKit(OLD_KIT) }), "tag: acceptance-gate is 3.7.0, want 3.8.0");
});

test("E2 tag (c): red when diagram-design moves off 3.0.0", async () => {
  await greenOnce("tag", () => tag.measure());
  const real = fetchKit(NEW_KIT);
  const files = {};
  for (const p of ["acceptance-gate", "dispatch", "diagram-design", "feature-loop", "knowledge", "roadmap"]) {
    const f = `plugins/${p}/.claude-plugin/plugin.json`;
    files[f] = readFileSync(join(real, f), "utf8");
  }
  const sound = tempRoot(files);
  assert.equal(tag.judge({ peeled: NEW_KIT.sha, kitDir: sound }).ok, true, "fixture: the copied plugin.json files are not green");
  const f = "plugins/diagram-design/.claude-plugin/plugin.json";
  const pkg = JSON.parse(files[f]);
  pkg.version = "3.8.0";
  redWith(tag.judge({ peeled: NEW_KIT.sha, kitDir: tempRoot({ ...files, [f]: `${JSON.stringify(pkg, null, 2)}\n` }) }), "tag: diagram-design is 3.8.0, want 3.0.0");
});

// --- E3 ci-line ----------------------------------------------------------------------------------------------------
const baseCi = () => `${git(ROOT, "show", `${BASE}:${CI}`)}\n`;
const patchText = () => readFileSync(join(ROOT, CI_PATCH), "utf8");
// The sound ci.yml: the file of the merge-base with the one pinned line moved, green against that merge-base and the
// kept patch — the ci.yml of HEAD once the owner applies the patch.
function soundCi() {
  const text = baseCi().replace(CI_CHANGED.from, CI_CHANGED.to);
  assert.notEqual(text, baseCi(), "fixture: the KIT_TAG line not found in the ci.yml of the merge-base");
  const r = ciLine.judge(text, baseCi(), patchText());
  assert.equal(r.ok, true, `fixture: the sound ci.yml is not green: ${lines(r).join(" | ")}`);
  return text;
}

test("E3 ci-line (a): red on the ci.yml of the merge-base", () => {
  soundCi();
  redWith(ciLine.judge(baseCi(), baseCi(), patchText()), "ci-line: KIT_TAG of the gate job is v3.7.0, want v3.8.0");
});

test("E3 ci-line (b): red when a second line of ci.yml changes", () => {
  const sound = soundCi();
  const broken = sound.replace("runs-on: ubuntu-24.04", "runs-on: ubuntu-22.04");
  assert.notEqual(broken, sound, "fixture: runs-on not found");
  redWith(ciLine.judge(broken, baseCi(), patchText()), "ci-line: ci.yml differs from origin/main in 2 lines");
});

test("E3 ci-line (c): red when the kept patch gives another tag", () => {
  const broken = patchText().replace("+      KIT_TAG: v3.8.0", "+      KIT_TAG: v3.8.1");
  assert.notEqual(broken, patchText(), "fixture: the + line of the patch not found");
  redWith(ciLine.judge(soundCi(), baseCi(), broken), "ci-line: ci-kit-tag.patch does not give the ci.yml of HEAD");
});

// --- E4 kiem-ban-cai -----------------------------------------------------------------------------------------------
let installRun = null;
const realInstall = () => (installRun ??= kiemBanCai.run(kiemBanCai.fetchKitWithTag(NEW_KIT)));
const withLast = (r, last) => ({ status: r.status, out: `${r.out.trimEnd().split("\n").slice(0, -1).join("\n")}\n${last}\n` });
const N = KIEM_BAN_CAI.checks;

test("E4 kiem-ban-cai (a): red when the install source is the tree of v3.7.0", async () => {
  await greenOnce("kiem-ban-cai", () => kiemBanCai.measure());
  const kitDir = kiemBanCai.fetchKitWithTag(NEW_KIT);
  // The cache rule the measures share: a fetch holding the tag GitHub serves is reused; a copy whose tag was made
  // locally at the same commit is not, so it is fetched again.
  assert.equal(cacheHasRealTag(kitDir, NEW_KIT), true, "cache rule: the fetch of the real tag is not reused");
  const forged = mkdtempSync(join(tmpdir(), "nk380-forged-"));
  git(forged, "init", "-q");
  git(forged, "fetch", "-q", "--depth", "1", NEW_KIT.url, NEW_KIT.sha);
  git(forged, "tag", NEW_KIT.tag, NEW_KIT.sha);
  assert.equal(git(forged, "rev-parse", `${NEW_KIT.tag}^{commit}`), NEW_KIT.sha, "fixture: the forged tag does not peel to the pinned commit");
  assert.equal(cacheHasRealTag(forged, NEW_KIT), false, "cache rule: a locally made tag at the pinned commit is reused as if it were the real tag");
  redWith(
    kiemBanCai.judge(kiemBanCai.run(kitDir, ["--nguon-cai", fetchKit(OLD_KIT)])),
    "kiem-ban-cai: kiem-ban-cai.mjs of v3.8.0 --ref v3.8.0 exit 1",
  );
});

test(`E4 kiem-ban-cai (b): red when the summary passes ${N - 1} of ${N} checks`, () => {
  const r = realInstall();
  assert.equal(kiemBanCai.judge(r).ok, true, "fixture: the real install check is not green");
  const broken = withLast(r, KIEM_BAN_CAI.lastLine.replace(`ĐẠT ${N}/${N}`, `ĐẠT ${N - 1}/${N}`));
  redWith(kiemBanCai.judge(broken), `kiem-ban-cai: passed ${N - 1} of ${N} checks`);
});

test("E4 kiem-ban-cai (c): red when the summary counts no check", () => {
  const r = realInstall();
  const broken = withLast(r, KIEM_BAN_CAI.lastLine.replace(`ĐẠT ${N}/${N}`, "ĐẠT 0/0"));
  redWith(kiemBanCai.judge(broken), "kiem-ban-cai: passed 0 checks, want at least 1");
});

// --- E5 kit-diff ---------------------------------------------------------------------------------------------------
let kitInput = null;
const kitDiffInput = () => (kitInput ??= kitDiff.readInput(ROOT));

test("E5 kit-diff (a): red when the changed files are not the matrix's", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const changed = input.changed.filter((f) => f !== "plugins/dispatch/scripts/may-phu.mjs");
  assert.equal(changed.length, input.changed.length - 1, "fixture: may-phu.mjs not among the changed files");
  redWith(kitDiff.judge({ ...input, changed }), "kit-diff: changed files differ from the matrix");
});

test("E5 kit-diff (b): red when the repo carries a copy of a CI-layer file", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const repoFiles = new Set([...input.repoFiles, "scripts/lib/evidence-core.cjs"]);
  redWith(kitDiff.judge({ ...input, repoFiles }), "kit-diff: repo carries a copy of lib/evidence-core.cjs from INIT-CI-COPY-LIST");
  // A re-copy file of 3.8.0 is guarded like the others.
  const withRecopy = new Set([...input.repoFiles, "scripts/hop-thu/hinh-dang.mjs"]);
  redWith(kitDiff.judge({ ...input, repoFiles: withRecopy }), "kit-diff: repo carries a copy of scripts/hop-thu/hinh-dang.mjs from INIT-CI-COPY-LIST");
});

test("E5 kit-diff (c): red when the gate job fetches the kit by branch, not by tag", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const ciText = input.ciText.replace('"refs/tags/$KIT_TAG"', "refs/heads/main");
  assert.notEqual(ciText, input.ciText, "fixture: refs/tags/$KIT_TAG not found in ci.yml");
  redWith(kitDiff.judge({ ...input, ciText }), "kit-diff: the gate job does not fetch the kit by refs/tags/$KIT_TAG");
});

test("E5 kit-diff (d): red when an executor runs a file outside the core's scripts and lib", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const broken = input.configText.replace("scripts/design-floor-s4.mjs", "commands/signoff.md");
  assert.notEqual(broken, input.configText, "fixture: design.floor script not found");
  redWith(
    kitDiff.judge({ ...input, executors: kitDiff.kitExecutors(broken) }),
    "kit-diff: executor design.floor runs commands/signoff.md, outside acceptance-gate/scripts and lib",
  );
});

test("E5 kit-diff (e): red when a re-copy file is missing from the changed set", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  for (const f of CI_LAYER_RECOPY) {
    const changed = input.changed.filter((x) => x !== `${NEW_KIT.core}/${f}`);
    assert.equal(changed.length, input.changed.length - 1, `fixture: ${f} not among the changed files`);
    redWith(kitDiff.judge({ ...input, changed }), `kit-diff: ${f} did not change between ${OLD_KIT.tag} and ${NEW_KIT.tag}`);
  }
});

test("E5 kit-diff (f): red when a re-copy file was not at the old tag", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  for (const f of CI_LAYER_RECOPY) {
    const oldCoreFiles = new Set([...input.oldCoreFiles].filter((x) => x !== `${NEW_KIT.core}/${f}`));
    assert.equal(oldCoreFiles.size, input.oldCoreFiles.size - 1, `fixture: ${f} not at the old tag`);
    redWith(kitDiff.judge({ ...input, oldCoreFiles }), `kit-diff: ${f} is not at ${OLD_KIT.tag}, want a changed file`);
  }
});

test("E5 kit-diff (g): red when a re-copy file is missing from INIT-CI-COPY-LIST", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  for (const f of CI_LAYER_RECOPY) {
    const rename = (list) => list.map((c) => (c.src === f ? { ...c, src: `${f}.khac` } : c));
    assert.notDeepEqual(rename(input.copies), input.copies, `fixture: ${f} not in the real copy list`);
    redWith(
      kitDiff.judge({ ...input, copies: rename(input.copies), oldCopies: rename(input.oldCopies) }),
      `kit-diff: ${f} is not in INIT-CI-COPY-LIST of ${NEW_KIT.tag}`,
    );
  }
});

test("E5 kit-diff (h): red when the two copy lists differ by one line", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const oldCopies = input.oldCopies.map((c, i) => (i === 0 ? { ...c, dest: `${c.dest}.old` } : c));
  redWith(kitDiff.judge({ ...input, oldCopies }), `kit-diff: INIT-CI-COPY-LIST of ${NEW_KIT.tag} is not the list of ${OLD_KIT.tag}`);
});

test("E5 kit-diff (i): red when the copy list of v3.8.0 gains an entry", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const copies = [...input.copies, { src: "scripts/vung-phu-kho.cjs", dest: "scripts/vung-phu-kho.cjs" }];
  redWith(kitDiff.judge({ ...input, copies }), `kit-diff: INIT-CI-COPY-LIST has ${input.copies.length + 1} entries, want ${input.copies.length}`);
});

// --- E6 gate-control -----------------------------------------------------------------------------------------------
let recheckOut = null;
const recheckNew = () => (recheckOut ??= gateControl.recheck(NEW_KIT, BASE));

test("E6 gate-control (a): red when one real run loses an OK line", () => {
  const out = recheckNew();
  assert.ok(gateControl.okRecords(out).length > 0, "fixture: the real run has no OK line");
  assert.equal(gateControl.compareRuns(out, out), null);
  const first = out.split("\n").findIndex((l) => l.startsWith("OK ["));
  const fewer = out
    .split("\n")
    .filter((_, i) => i !== first)
    .join("\n");
  const red = gateControl.compareRuns(out, fewer);
  assert.ok(red?.startsWith("gate-control: OK records differ"), `got: ${red}`);
});

test("E6 gate-control (b): red when both runs OK fewer records than have a contract", () => {
  const out = recheckNew();
  const want = gateControl.contractsAt(BASE);
  assert.equal(gateControl.compareRuns(out, out, want), null, "fixture: the real run is not green against the git count");
  const none = out
    .split("\n")
    .filter((l) => !l.startsWith("OK ["))
    .join("\n");
  assert.equal(gateControl.compareRuns(none, none, want), `gate-control: OK 0 records, want ${want}`);
});

test("E6 gate-control (c): red when the two kits print different verdict lines on HEAD", () => {
  const out = gateControl.headRun(NEW_KIT);
  assert.equal(gateControl.compareHead(out, out), null, "fixture: the real HEAD run is not green against itself");
  const extra = `${out}\nVIOLATION [${SLUG}]: a reason only one kit prints`;
  assert.equal(gateControl.compareHead(out, extra), "gate-control: verdict lines on HEAD differ between kits");
});

test("E6 gate-control (d): red when a real merge-base run ran no rules", () => {
  const out = recheckNew();
  assert.ok(gateControl.rulesRan(out) > 0, "fixture: the real run ran no rules");
  assert.equal(gateControl.compareRuns(out, out), null);
  const zero = out.replace(/^pre-merge-check: rules ran=\d+/m, "pre-merge-check: rules ran=0");
  assert.equal(gateControl.compareRuns(out, zero), `gate-control: kit ${NEW_KIT.tag} ran no rules`);
});

// --- E7 signed-cards -----------------------------------------------------------------------------------------------
let built = null;
const realCards = () => (built ??= signedCards.buildCards());

test("E7 signed-cards (a): red when the v3.8.0 card of one record gains a byte", () => {
  const { cards, want } = realCards();
  assert.equal(signedCards.judge(cards, want).ok, true, "fixture: the real cards are not green");
  const slug = want[0];
  const c = cards.get(slug);
  const broken = new Map(cards).set(slug, { old: c.old, new: { ...c.new, html: `${c.new.html} ` } });
  redWith(signedCards.judge(broken, want), `signed-cards: card of ${slug} differs between kits`);
});

test("E7 signed-cards (b): red when the built set is one card short", () => {
  const { cards, want } = realCards();
  const short = new Map(cards);
  short.delete(want[0]);
  redWith(signedCards.judge(short, want), `signed-cards: built ${want.length - 1} cards, want ${want.length}`);
});

test("E7 signed-cards (c): red when a card stops with exit 2 under v3.8.0", () => {
  const { cards, want } = realCards();
  const slug = want[0];
  const c = cards.get(slug);
  const broken = new Map(cards).set(slug, { old: c.old, new: { status: 2, html: "" } });
  redWith(signedCards.judge(broken, want), `signed-cards: card of ${slug} did not render with kit ${NEW_KIT.tag} (exit 2)`);
});

test("E7 signed-cards (d): red when the merge-base has no signed record", () => {
  redWith(signedCards.judge(new Map(), []), `signed-cards: no signed record at ${mergeBase(repoRoot()).slice(0, 8)} (merge-base), want at least 1`);
});

// --- E8 gate-branch ------------------------------------------------------------------------------------------------
// The target tree: a worktree of HEAD with the kept patch applied when ci.yml does not carry it yet, and this record's
// folder as it stands copied in, committed. The gate of the kit KIT_TAG names runs on it against the merge-base.
let headGate = null;
async function headGateOut() {
  if (headGate === null) {
    await withWorktree("HEAD", async (dir) => {
      if (spawnSync("git", ["-C", dir, "apply", "--check", join(ROOT, CI_PATCH)]).status === 0)
        execFileSync("git", ["-C", dir, "apply", join(ROOT, CI_PATCH)]);
      cpSync(join(ROOT, "_acceptance", SLUG), join(dir, "_acceptance", SLUG), { recursive: true });
      if (git(dir, "status", "--porcelain")) commitAll(dir, "chore: probe the target tree of the record");
      const kit = ciKit(dir);
      headGate = runGate(coreRoot(kit, fetchKit(kit)), dir, ["--base", BASE]).out;
    });
  }
  assert.equal(gateBranch.judge(headGate).ok, true, `fixture: the unsigned gate output is not green without --signed: ${gateBranch.judge(headGate).line}`);
  return headGate;
}

test("E8 gate-branch (a): red on the merge-base + the two pins without a record", async () => {
  await withWorktree(BASE, async (dir) => {
    execFileSync("git", ["-C", dir, "apply", join(ROOT, CI_PATCH)]);
    const file = join(dir, SETTINGS);
    const text = readFileSync(file, "utf8");
    writeFileSync(file, text.replace(SETTINGS_CHANGED.from, SETTINGS_CHANGED.to));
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
  const broken = sound.replace(/KIT_TAG: v3\.8\.0/, "KIT_TAG: v9.9.9");
  assert.notEqual(broken, sound, "fixture: KIT_TAG v3.8.0 not found");
  assert.equal(ciKit(tempRoot({ [CI]: sound })), NEW_KIT, "fixture: the sound ci.yml does not name the kit of the matrix");
  const dir = tempRoot({ [CI]: broken });
  assert.throws(() => ciKit(dir), /^Error: ci-tag: KIT_TAG of the gate job is v9\.9\.9, want v3\.8\.0$/);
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

// --- E11 ci-run (not-run this round; pure tests only) --------------------------------------------------------------
// Which run is read is a pure function of the list `gh run list --commit` returns, so these do not call gh.
const RUN_SHA = "a".repeat(40);
const ghRun = (over) => ({
  databaseId: 7,
  workflowName: "CI",
  headSha: RUN_SHA,
  status: "completed",
  event: "pull_request",
  createdAt: "2026-12-09T01:00:00Z",
  ...over,
});

test("E11 ci-run (c): a newer run of another workflow on the same commit does not hide the CI run", () => {
  const other = ghRun({ databaseId: 9, workflowName: "Security", createdAt: "2026-12-09T02:00:00Z" });
  assert.equal(ciRun.pickRun([other, ghRun()], RUN_SHA).databaseId, 7);
  assert.equal(ciRun.pickRun([other], RUN_SHA), null);
  const head = git(ROOT, "rev-parse", "HEAD").slice(0, 8);
  assert.deepEqual(ciRun.readLog(ROOT, () => null), { code: 2, line: `ci-run: no CI run on ${head}` });
});

test("E11 ci-run (d): a CI run still in progress stops with its own line, and a finished run wins over a re-run", () => {
  const running = ghRun({ databaseId: 8, status: "in_progress", createdAt: "2026-12-09T03:00:00Z" });
  assert.equal(ciRun.pickRun([running, ghRun()], RUN_SHA).databaseId, 7);
  const head = git(ROOT, "rev-parse", "HEAD").slice(0, 8);
  assert.deepEqual(ciRun.readLog(ROOT, (sha) => ciRun.pickRun([running], RUN_SHA) && { ...running, headSha: sha }), {
    code: 2,
    line: `ci-run: CI run 8 on ${head} not finished (in_progress)`,
  });
});

// --- E12 keys-kiem -------------------------------------------------------------------------------------------------
const CONFIG = "_acceptance/config.yaml";
const kitCores = () => ({ oldCore: coreRoot(OLD_KIT, fetchKit(OLD_KIT)), newCore: coreRoot(NEW_KIT, fetchKit(NEW_KIT)) });
const kiemRuns = (root) => {
  const c = kitCores();
  return { old: keysKiem.runKiem(c.oldCore, root), new: keysKiem.runKiem(c.newCore, root) };
};
const kiemOn = (text) => keysKiem.judge({ runs: kiemRuns(tempRoot({ [CONFIG]: text })), before: "x", after: "x" });
const configText = () => readFileSync(join(ROOT, CONFIG), "utf8");
// The config with `extra` lines written right after red_on_base, inside feature_loop.
function configWith(extra) {
  const text = configText().replace(/^( {2}red_on_base: true.*)$/m, `$1\n${extra}`);
  assert.notEqual(text, configText(), "fixture: red_on_base line not found");
  return text;
}
// The real runs on HEAD with the JSON of one side edited by `edit` (a function of the parsed JSON).
const kiemEdited = (side, edit) => {
  const runs = kiemRuns(ROOT);
  const d = JSON.parse(runs[side].out);
  edit(d);
  return keysKiem.judge({ runs: { ...runs, [side]: { ...runs[side], out: JSON.stringify(d) } }, before: "x", after: "x" });
};

test("E12 keys-kiem (a): red when a key is written under both names with different values", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  assert.equal(kiemOn(configText()).ok, true, "fixture: the real config is not green in a temp root");
  redWith(kiemOn(configWith("  do_san_tren_nen: false")), `keys-kiem: ${OLD_KIT.tag}: 1 red line`);
});

test("E12 keys-kiem (b): red when a key the repo turns on reads off", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  const off = configText().replace(/^( {2}merge_on_signoff:) true/m, "$1 false");
  assert.notEqual(off, configText(), "fixture: merge_on_signoff line not found");
  redWith(kiemOn(off), `keys-kiem: ${OLD_KIT.tag}: feature_loop.merge_on_signoff reads as`);
});

test("E12 keys-kiem (c): red when the check changed the config file", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  redWith(keysKiem.judge({ runs: kiemRuns(ROOT), before: "a", after: "b" }), `keys-kiem: so-khoa.cjs --kiem changed ${CONFIG}`);
});

test("E12 keys-kiem (d): red when the v3.8.0 ledger adds other rows than the one opt-in key", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  redWith(
    kiemEdited("new", (d) => {
      d.khoa = d.khoa.filter((k) => k.khoa !== NEW_OPT_IN_KEYS[0]);
    }),
    `keys-kiem: ${NEW_KIT.tag} adds rows`,
  );
});

test("E12 keys-kiem (e): red when an opt-in key of v3.8.0 is not absent", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  redWith(
    kiemEdited("new", (d) => {
      d.khoa.find((k) => k.khoa === NEW_OPT_IN_KEYS[0]).trang_thai = "bật";
    }),
    `keys-kiem: ${NEW_OPT_IN_KEYS[0]} reads as «bật», want «vắng»`,
  );
});

test("E12 keys-kiem (f): red when the check prints a yellow flag", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  redWith(
    kiemEdited("new", (d) => {
      d.vang = ["feature_loop.do_san_tren_nen là tên cũ của feature_loop.red_on_base"];
    }),
    `keys-kiem: ${NEW_KIT.tag}: 1 yellow flags, want 0`,
  );
});

test("E12 keys-kiem (g): red when a row both kits list reads differently", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  redWith(
    kiemEdited("old", (d) => {
      d.khoa.find((k) => k.khoa === "feature_loop.suite_keys").trang_thai = "vắng — hành vi cũ";
    }),
    "keys-kiem: feature_loop.suite_keys reads «vắng — hành vi cũ» under v3.7.0",
  );
});

test("E12 keys-kiem (h): red on a config that turns on an opt-in key of 3.5.0 the repo leaves out", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  redWith(kiemOn(configWith("  duong_nen_doc_lai: true")), `keys-kiem: ${OLD_KIT.tag}: feature_loop.duong_nen_doc_lai reads as «bật», want «vắng»`);
});

test("E12 keys-kiem (i): red on a config with repin_scope full (the repo's value is diff)", async () => {
  await greenOnce("keys-kiem", () => keysKiem.measure());
  const full = configText().replace(/^( {2}repin_scope:) diff/m, "$1 full");
  assert.notEqual(full, configText(), "fixture: repin_scope line not found");
  redWith(kiemOn(full), `keys-kiem: ${OLD_KIT.tag}: feature_loop.repin_scope reads as «full», want «diff»`);
});

// --- E13 key-reads -------------------------------------------------------------------------------------------------
const realReads = () => keyReads.readAll({ ...kitCores(), root: ROOT });
const readsOn = async (text) => keyReads.judge(await keyReads.readAll({ ...kitCores(), root: tempGit({ [CONFIG]: text }) }));

test("E13 key-reads (a): red when the v3.8.0 reader gets another value for a key the repo turns on", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const real = await realReads();
  assert.equal(keyReads.judge(real).ok, true, "fixture: the real reads are not green");
  const on = real.on.map((v, i) => (i === 0 ? { ...v, new: null } : v));
  redWith(keyReads.judge({ ...real, on }), "key-reads: v3.8.0 reads feature_loop.route_out_of_contract as null, want true");
});

test("E13 key-reads (b): red on a config with red_on_base off", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const off = configText().replace(/^( {2}red_on_base:) true/m, "$1 false");
  assert.notEqual(off, configText(), "fixture: red_on_base line not found");
  redWith(await readsOn(off), "key-reads: v3.7.0 reads feature_loop.red_on_base as false, want true");
});

test("E13 key-reads (c): red on a config that turns on an opt-in key of v3.5.0", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  redWith(await readsOn(configWith("  duong_nen_doc_lai: true")), "key-reads: v3.8.0 reads feature_loop.duong_nen_doc_lai as true, want absent");
});

test("E13 key-reads (d): red when --chuan-hoa prints a DO line (two names, two values)", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const dir = tempRoot({ [CONFIG]: configWith("  do_san_tren_nen: false") });
  const real = await realReads();
  const chuanHoa = keyReads.chuanHoaRun(kitCores().newCore, dir);
  redWith(keyReads.judge({ ...real, chuanHoa }), "key-reads: so-khoa.cjs --chuan-hoa exit 3");
});

test("E13 key-reads (e): red when a record's evals.yaml declares carry_inputs", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const evals = "_acceptance/probe/evals.yaml";
  const dir = tempGit({
    [CONFIG]: configText(),
    [evals]: "evals:\n  - id: E1\n    executor: script\n    cmd: true\n    carry_inputs: [\"src/**\"]\n",
  });
  assert.deepEqual(keyReads.evalsDeclaring(tempGit({ [CONFIG]: configText(), [evals]: "evals: []\n" })), [], "fixture: a plain evals.yaml is flagged");
  redWith(keyReads.judge(await keyReads.readAll({ ...kitCores(), root: dir })), "key-reads: 1 record(s) declare carry_inputs: probe");
});

test("E13 key-reads (f): red on a config that declares suites_from_ci (3.7.0) as a block list", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  redWith(
    await readsOn(configWith('  suites_from_ci:\n    - "executors.script.check quick"')),
    'key-reads: v3.8.0 reads feature_loop.suites_from_ci as ["executors.script.check quick"], want absent',
  );
});

test("E13 key-reads (g): red when the kit's one reader of suites_from_ci says the key is on", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const real = await realReads();
  // Positive control: the real reader, fed a config that declares the key, reads it as on — so the off it reads on the
  // repo's config is a reading, not the reader's default. The red side takes that very reading.
  const on = await keyReads.readAll({ ...kitCores(), root: tempGit({ [CONFIG]: configWith('  suites_from_ci:\n    - "check quick"') }) });
  assert.equal(on.ciOn, true, `fixture: ${CI_READER} does not read a declared suites_from_ci as on`);
  assert.equal(real.ciOn, false, `fixture: ${CI_READER} reads the repo's config as on`);
  redWith(keyReads.judge({ ...real, ciOn: on.ciOn }), `key-reads: ${CI_READER} of ${NEW_KIT.tag} reads suites_from_ci as on, want off`);
});

test("E13 key-reads (h): red on a config that declares suite_long_running (new in 3.8.0)", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  redWith(
    await readsOn(configWith('  suite_long_running:\n    - "executors.script.e2e 60"')),
    'key-reads: v3.8.0 reads feature_loop.suite_long_running as ["executors.script.e2e 60"], want absent',
  );
});

test("E13 key-reads (i): red when the pre-push hook's reader of either kit says pre_push_premerge is off", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const real = await realReads();
  // Positive control: the real reader of each kit, fed the repo's config with the key off, reads off — so the on it
  // reads on the repo's config is a reading, not the reader's default. The red side takes that very reading.
  const offText = configText().replace(/^( {2}pre_push_premerge:) true/m, "$1 false");
  assert.notEqual(offText, configText(), "fixture: pre_push_premerge line not found");
  const off = await keyReads.readAll({ ...kitCores(), root: tempGit({ [CONFIG]: offText }) });
  assert.equal(off.prePushOn.old, false, `fixture: ${PRE_PUSH_READER} of ${OLD_KIT.tag} does not read pre_push_premerge: false as off`);
  assert.equal(off.prePushOn.new, false, `fixture: ${PRE_PUSH_READER} of ${NEW_KIT.tag} does not read pre_push_premerge: false as off`);
  redWith(
    keyReads.judge({ ...real, prePushOn: { ...real.prePushOn, new: off.prePushOn.new } }),
    `key-reads: ${PRE_PUSH_READER.replace("plugins/feature-loop/", "")} of ${NEW_KIT.tag} reads pre_push_premerge as off, want on`,
  );
});

test("E13 key-reads (j): red when the re-pin lane's reader of either kit says repin_scope is not diff", async () => {
  await greenOnce("key-reads", () => keyReads.measure());
  const real = await realReads();
  // Positive control: the real reader, fed the repo's config with repin_scope: full, reads full — and the red side takes
  // that very reading, not a value typed here.
  const fullText = configText().replace(/^( {2}repin_scope:) diff/m, "$1 full");
  assert.notEqual(fullText, configText(), "fixture: repin_scope line not found");
  const full = await keyReads.readAll({ ...kitCores(), root: tempGit({ [CONFIG]: fullText }) });
  assert.equal(full.repinScope.old, "full", `fixture: ${REPIN_SCOPE_READER} of ${OLD_KIT.tag} does not read repin_scope: full as full`);
  redWith(
    keyReads.judge({ ...real, repinScope: { ...real.repinScope, old: full.repinScope.old } }),
    `key-reads: ${REPIN_SCOPE_READER.replace("plugins/feature-loop/", "")} of ${OLD_KIT.tag} reads repin_scope as full, want diff`,
  );
});

// --- E14 dot-and-scope ---------------------------------------------------------------------------------------------
let dotInput = null;
async function dotScopeInput() {
  if (dotInput === null) {
    const base = BASE;
    const core = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
    const slugs = dotAndScope.slugsWithEvals(ROOT);
    dotInput = {
      dots: await dotAndScope.readDots(ROOT),
      scope: dotAndScope.runScope(core, ROOT, { base, slugs }),
      ruleOn: dotAndScope.ruleOn(core, configText()),
      base,
      want: slugs.length,
      slugs,
    };
  }
  return dotInput;
}
// The first dot package of the tree with `edit` applied to its parsed JSON, read by both kits' shape checks.
async function dotsEdited(edit) {
  const files = dotAndScope.dotFiles(ROOT);
  const pkg = JSON.parse(readFileSync(join(ROOT, files[0]), "utf8"));
  edit(pkg);
  return dotAndScope.readDots(ROOT, { [files[0]]: JSON.stringify(pkg) });
}

test("E14 dot-and-scope (a): red when a dot package declares gop_tha_o_do_san (unknown key to dispatch v3.7.0)", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  const dots = await dotsEdited((p) => {
    p.gop_tha_o_do_san = true;
  });
  assert.equal(dots[0].new.ok, true, `fixture: the gop_tha_o_do_san package does not pass dispatch v3.8.0: ${dots[0].new.err}`);
  redWith(
    dotAndScope.judge({ ...input, dots }),
    `dot-and-scope: ${dots[0].file} fails the config check of dispatch v3.7.0: dieu-phoi.config.json: khoá lạ gop_tha_o_do_san`,
  );
});

test("E14 dot-and-scope (b): red when a dot package declares luoi_gop_nhanh (unknown key to dispatch v3.7.0)", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  const dots = await dotsEdited((p) => {
    p.luoi_gop_nhanh = ["CI"];
  });
  assert.equal(dots[0].new.ok, true, `fixture: the luoi_gop_nhanh package does not pass dispatch v3.8.0: ${dots[0].new.err}`);
  redWith(
    dotAndScope.judge({ ...input, dots }),
    `dot-and-scope: ${dots[0].file} fails the config check of dispatch v3.7.0: dieu-phoi.config.json: khoá lạ luoi_gop_nhanh`,
  );
});

test("E14 dot-and-scope (c): red when a new eval has paths [\"**\"] without vung_toan_kho", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  const core = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const evalsOf = (extra) =>
    `schema_version: 1\nfeature_slug: probe\nevals:\n  - id: E1\n    criterion: AC-1\n    executor: script\n    cmd: make check\n    paths: ["**"]\n${extra}    expected: "exit 0"\n`;
  const files = { [CONFIG]: configText(), "src/a.ts": "export {};\n" };
  const sound = dotAndScope.runScope(core, tempGit({ ...files, "_acceptance/probe/evals.yaml": evalsOf('    vung_toan_kho: "suite chung"\n') }));
  assert.equal(sound.status, 0, `fixture: an eval with vung_toan_kho is refused: ${sound.out}`);
  const scope = dotAndScope.runScope(core, tempGit({ ...files, "_acceptance/probe/evals.yaml": evalsOf("") }));
  redWith(dotAndScope.judge({ ...input, scope }), `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} exit 1: VUNG-PHU-KHO probe/E1: «**» phủ cả kho`);
});

test("E14 dot-and-scope (d): red when the config does not turn the whole-repo rule on", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  // The rule bites on either key (batLuat of vung-phu-kho.cjs), and this repo sets both: turn both off.
  const staleOff = configText().replace(/^( {2}stale_scope:) paths/m, "$1 off");
  assert.notEqual(staleOff, configText(), "fixture: stale_scope line not found");
  const off = staleOff.replace(/^( {2}repin_scope:) diff/m, "$1 off");
  assert.notEqual(off, staleOff, "fixture: repin_scope line not found");
  const core = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  assert.equal(dotAndScope.ruleOn(core, staleOff), true, "fixture: repin_scope: diff alone does not keep the rule on");
  redWith(dotAndScope.judge({ ...input, ruleOn: dotAndScope.ruleOn(core, off) }), "dot-and-scope: the vung-phu-kho rule is off");
});

test("E14 dot-and-scope (e): red when the tree has no dot package", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  redWith(dotAndScope.judge({ ...input, dots: await dotAndScope.readDots(tempRoot({ [CONFIG]: configText() })) }), "dot-and-scope: no dot package under docs/plan, want at least 1");
});

test("E14 dot-and-scope (f): red when the real scan leaves out one record with an evals.yaml", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  assert.equal(dotAndScope.judge(input).ok, true, "fixture: the full scan is not green");
  const core = coreRoot(NEW_KIT, fetchKit(NEW_KIT));
  const scope = dotAndScope.runScope(core, ROOT, { base: input.base, slugs: input.slugs.slice(1) });
  assert.equal(scope.status, 0, `fixture: the short scan does not exit 0: ${scope.out}`);
  redWith(
    dotAndScope.judge({ ...input, scope }),
    `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} scanned ${input.want - 1} records, want ${input.want} (records with an evals.yaml in the tree)`,
  );
});

test("E14 dot-and-scope (g): red when the scan exits 0 and prints no summary line", async () => {
  await greenOnce("dot-and-scope", () => dotAndScope.measure());
  const input = await dotScopeInput();
  const out = input.scope.out.replace(/^vung-phu-kho: .*$/m, "");
  assert.notEqual(out, input.scope.out, "fixture: the real scan printed no summary line");
  redWith(dotAndScope.judge({ ...input, scope: { status: 0, out } }), `dot-and-scope: ${SCOPE_CHECK} of ${NEW_KIT.tag} exit 0 with no summary line`);
});
