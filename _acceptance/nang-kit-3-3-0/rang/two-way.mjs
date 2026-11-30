// Two-way check of every measure of nang-kit-3-3-0: green on the real thing, red with its pinned message on a copy
// broken in exactly what the measure guards. Messages are the ones pinned in evals.yaml.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";

import * as ciLine from "./ci-line.mjs";
import * as ciRun from "./ci-run.mjs";
import { ciKit } from "./ci-tag.mjs";
import * as gateBranch from "./gate-branch.mjs";
import * as gateControl from "./gate-control.mjs";
import * as kiemBanCai from "./kiem-ban-cai.mjs";
import * as kitDiff from "./kit-diff.mjs";
import { commitAll, coreRoot, fetchKit, git, mergeBase, repoRoot, runGate, worktree } from "./kit.mjs";
import { CARD_EXCEPTION, CI_PATCH, KIEM_BAN_CAI, KIT_CHANGED, NEW_KIT, OLD_KIT, SLUG } from "./matrix.mjs";
import * as settings from "./settings.mjs";
import * as signedCards from "./signed-cards.mjs";
import * as tag from "./tag.mjs";

const ROOT = repoRoot();
const BASE = mergeBase(ROOT);
const CI = ".github/workflows/ci.yml";
const lines = (r) => [].concat(r.line);

const green = new Map();
async function greenOnce(name, fn) {
  if (!green.has(name)) green.set(name, await fn());
  const r = green.get(name);
  assert.equal(r.ok, true, `${name} not green on HEAD: ${lines(r).join(" | ")}`);
}

function tempRoot(files) {
  const dir = mkdtempSync(join(tmpdir(), "nk330-copy-"));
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
test("matrix: the 41 changed files of matrix.mjs equal git diff --name-only v3.1.1 v3.3.0 -- plugins/ of a real fetch", () => {
  assert.deepEqual(kitDiff.changedFiles(kitDiff.kitPair()), [...KIT_CHANGED].sort());
});

// --- E1 settings ---------------------------------------------------------------------------------------------------
const baseSettings = () => git(ROOT, "show", `${BASE}:.claude/settings.json`);
const market = () => settings.kitMarketplace(fetchKit(NEW_KIT));

test("E1 settings (a): red on the settings of the merge-base", async () => {
  await greenOnce("settings", () => settings.measure());
  redWith(settings.judge(baseSettings(), baseSettings(), market()), "settings: marketplace not pinned to v3.3.0");
});

test("E1 settings (b): red when a second line changes", async () => {
  await greenOnce("settings", () => settings.measure());
  const s = JSON.parse(readFileSync(join(ROOT, ".claude/settings.json"), "utf8"));
  s.enabledPlugins["superpowers@claude-plugins-official"] = false;
  redWith(settings.judge(`${JSON.stringify(s, null, 2)}\n`, baseSettings(), market()), "settings: differs from origin/main in 2 lines");
});

// --- E2 tag --------------------------------------------------------------------------------------------------------
test("E2 tag (a): red when the tag peels to another commit", async () => {
  await greenOnce("tag", () => tag.measure());
  redWith(
    tag.judge({ peeled: OLD_KIT.sha, kitDir: fetchKit(NEW_KIT) }),
    "tag: v3.3.0 on phanlemanh/delivery-loop is 1193bc22, want c3db0a5c",
  );
});

test("E2 tag (b): red on the plugin versions of v3.1.1", async () => {
  await greenOnce("tag", () => tag.measure());
  redWith(tag.judge({ peeled: NEW_KIT.sha, kitDir: fetchKit(OLD_KIT) }), "tag: acceptance-gate is 3.1.1, want 3.3.0");
});

// --- E3 ci-line ----------------------------------------------------------------------------------------------------
const headCi = () => readFileSync(join(ROOT, CI), "utf8");
const baseCi = () => `${git(ROOT, "show", `${BASE}:${CI}`)}\n`;
const patchText = () => readFileSync(join(ROOT, CI_PATCH), "utf8");

test("E3 ci-line (a): red on the ci.yml of the merge-base", async () => {
  await greenOnce("ci-line", () => ciLine.measure());
  redWith(ciLine.judge(baseCi(), baseCi(), patchText()), "ci-line: KIT_TAG of the gate job is v3.1.1, want v3.3.0");
});

test("E3 ci-line (b): red when a second line of ci.yml changes", async () => {
  await greenOnce("ci-line", () => ciLine.measure());
  const broken = headCi().replace("runs-on: ubuntu-latest", "runs-on: ubuntu-24.04");
  assert.notEqual(broken, headCi(), "fixture: runs-on not found");
  redWith(ciLine.judge(broken, baseCi(), patchText()), "ci-line: ci.yml differs from origin/main in 2 lines");
});

test("E3 ci-line (c): red when the kept patch gives another tag", async () => {
  await greenOnce("ci-line", () => ciLine.measure());
  const broken = patchText().replace("+      KIT_TAG: v3.3.0", "+      KIT_TAG: v3.3.1");
  assert.notEqual(broken, patchText(), "fixture: the + line of the patch not found");
  redWith(ciLine.judge(headCi(), baseCi(), broken), "ci-line: ci-kit-tag.patch does not give the ci.yml of HEAD");
});

// --- E4 kiem-ban-cai -----------------------------------------------------------------------------------------------
let installRun = null;
const realInstall = () => (installRun ??= kiemBanCai.run(kiemBanCai.fetchKitWithTag(NEW_KIT)));
const withLast = (r, last) => ({ status: r.status, out: `${r.out.trimEnd().split("\n").slice(0, -1).join("\n")}\n${last}\n` });

test("E4 kiem-ban-cai (a): red when the install source is the tree of v3.1.1", async () => {
  await greenOnce("kiem-ban-cai", () => kiemBanCai.measure());
  const kitDir = kiemBanCai.fetchKitWithTag(NEW_KIT);
  redWith(
    kiemBanCai.judge(kiemBanCai.run(kitDir, ["--nguon-cai", fetchKit(OLD_KIT)])),
    "kiem-ban-cai: kiem-ban-cai.mjs of v3.3.0 --ref v3.3.0 exit 1",
  );
});

test("E4 kiem-ban-cai (b): red when the summary passes 7 of 8 checks", () => {
  const r = realInstall();
  assert.equal(kiemBanCai.judge(r).ok, true, "fixture: the real install check is not green");
  const broken = withLast(r, KIEM_BAN_CAI.lastLine.replace("ĐẠT 8/8", "ĐẠT 7/8"));
  redWith(kiemBanCai.judge(broken), "kiem-ban-cai: passed 7 of 8 checks");
});

test("E4 kiem-ban-cai (c): red when the summary counts no check", () => {
  const r = realInstall();
  const broken = withLast(r, KIEM_BAN_CAI.lastLine.replace("ĐẠT 8/8", "ĐẠT 0/0"));
  redWith(kiemBanCai.judge(broken), "kiem-ban-cai: passed 0 checks, want at least 1");
});

// --- E5 kit-diff ---------------------------------------------------------------------------------------------------
let kitInput = null;
const kitDiffInput = () => (kitInput ??= kitDiff.readInput(ROOT));

test("E5 kit-diff (a): red when the changed files are not the matrix's", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const changed = input.changed.filter((f) => f !== "plugins/dispatch/scripts/gop.mjs");
  assert.equal(changed.length, input.changed.length - 1, "fixture: gop.mjs not among the changed files");
  redWith(kitDiff.judge({ ...input, changed }), "kit-diff: changed files differ from the matrix");
});

test("E5 kit-diff (b): red when the repo carries a copy of a CI-layer file", async () => {
  await greenOnce("kit-diff", () => kitDiff.measure());
  const input = kitDiffInput();
  const repoFiles = new Set([...input.repoFiles, "scripts/lib/evidence-core.cjs"]);
  redWith(kitDiff.judge({ ...input, repoFiles }), "kit-diff: repo carries a copy of lib/evidence-core.cjs from INIT-CI-COPY-LIST");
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

// --- E7 signed-cards -----------------------------------------------------------------------------------------------
let built = null;
const realCards = () => (built ??= signedCards.buildCards());

test("E7 signed-cards (a): red when the v3.3.0 card of another record gains a byte", () => {
  const { cards, want } = realCards();
  assert.equal(signedCards.judge(cards, want).ok, true, "fixture: the real cards are not green");
  const slug = want.find((s) => s !== CARD_EXCEPTION.slug);
  const c = cards.get(slug);
  const broken = new Map(cards).set(slug, { old: c.old, new: { ...c.new, html: `${c.new.html} ` } });
  redWith(signedCards.judge(broken, want), `signed-cards: card of ${slug} differs between kits`);
});

test("E7 signed-cards (b): red when english-query-words changes one more line", () => {
  const { cards, want } = realCards();
  const c = cards.get(CARD_EXCEPTION.slug);
  // The first text node after the style block — a line neither of the two allowed carry lines.
  const at = c.new.html.indexOf("</style>") + "</style>".length;
  const other = c.new.html.slice(0, at) + c.new.html.slice(at).replace(/>([^<\s][^<]{3,})</, ">$1 (đổi)<");
  assert.notEqual(other, c.new.html, "fixture: no text node after the style block of the v3.3.0 card");
  const broken = new Map(cards).set(CARD_EXCEPTION.slug, { old: c.old, new: { ...c.new, html: other } });
  redWith(signedCards.judge(broken, want), "signed-cards: english-query-words differs beyond the two carry lines");
  // The three pinned lines, each changed in one place on the real cards: a number, a tail, the old side, a second copy.
  // Edits are made on the card markup (a count line is split by a <b> tag), each inside one of the three lines.
  const { added } = CARD_EXCEPTION;
  for (const [side, from, to] of [
    ["new", "<b>17/17 phép kiểm máy đều đạt</b>", "<b>99/99 phép kiểm máy đều đạt</b>"],
    ["new", "· bằng chứng đủ, không lỗi.</div>", "· bằng chứng THIẾU</div>"],
    ["new", `>${added}<`, `>${added.replace(/^12 /, "1 ")}<`],
    ["new", `>${added}<`, `>${added.replace(", E16", "")}<`],
    ["new", `>${added}</div>`, `>${added}</div><div>${added}</div>`],
    ["old", "<b>5/17 phép kiểm máy đạt · 12 CHƯA đạt</b>", "<b>6/17 phép kiểm máy đạt · 11 CHƯA đạt</b>"],
    ["old", "</b> — xem lại trước khi ký.</div>", "</b></div>"],
  ]) {
    const html = c[side].html.replace(from, to);
    assert.notEqual(html, c[side].html, `fixture: the pinned line not found in the ${side} card: ${from}`);
    const rel = new Map(cards).set(CARD_EXCEPTION.slug, { ...c, [side]: { ...c[side], html } });
    redWith(signedCards.judge(rel, want), "signed-cards: english-query-words differs beyond the two carry lines");
  }
});

test("E7 signed-cards (c): red when the built set is one card short", () => {
  const { cards, want } = realCards();
  const short = new Map(cards);
  short.delete(want.find((s) => s !== CARD_EXCEPTION.slug));
  redWith(signedCards.judge(short, want), `signed-cards: built ${want.length - 1} cards, want ${want.length}`);
});

// --- E8 gate-branch ------------------------------------------------------------------------------------------------
let headGate = null;
function headGateOut() {
  if (headGate === null) {
    const kit = ciKit(ROOT);
    headGate = runGate(coreRoot(kit, fetchKit(kit)), ROOT, ["--base", "origin/main"]).out;
  }
  assert.equal(gateBranch.judge(headGate).ok, true, "fixture: the unsigned gate output is not green without --signed");
  return headGate;
}

test("E8 gate-branch (a): red on the merge-base + the two pins without a record", async () => {
  await greenOnce("gate-branch", () => gateBranch.measure({ save: false }));
  await withWorktree(BASE, async (dir) => {
    const patch = git(ROOT, "diff", BASE, "HEAD", "--", ".claude/settings.json", CI);
    execFileSync("git", ["-C", dir, "apply"], { input: `${patch}\n` });
    commitAll(dir, "chore: probe the pins without a record");
    redWith(await gateBranch.measure({ root: dir, base: BASE, save: false }), `gate-branch: VIOLATION not naming ${SLUG}`);
  });
});

test("E8 gate-branch (b): --signed is red on the real gate output while this record is unsigned", () => {
  redWith(gateBranch.judge(headGateOut(), { signed: true }), "gate-branch: --signed wants 0 VIOLATION");
});

test("E8 gate-branch (c): red when ci.yml names a kit tag outside the matrix", () => {
  const broken = headCi().replace(/KIT_TAG: v3\.3\.0/, "KIT_TAG: v9.9.9");
  assert.notEqual(broken, headCi(), "fixture: KIT_TAG v3.3.0 not found");
  const dir = tempRoot({ [CI]: broken });
  assert.throws(() => ciKit(dir), /^Error: ci-tag: KIT_TAG of the gate job is v9\.9\.9, want v3\.3\.0$/);
});

test("E8 gate-branch (d): red when the gate ran no rules", () => {
  const out = headGateOut();
  const broken = out.replace(/^pre-merge-check: rules ran=\d+/m, "pre-merge-check: rules ran=0");
  assert.notEqual(broken, out, "fixture: rules ran line not found");
  redWith(gateBranch.judge(broken), "gate-branch: no rules ran");
});

test("E8 gate-branch (e): red before signature when no stop names this record", () => {
  const out = headGateOut();
  const none = out
    .split("\n")
    .filter((l) => !l.startsWith("VIOLATION"))
    .join("\n");
  assert.notEqual(none, out, "fixture: the real unsigned output has no VIOLATION line");
  redWith(gateBranch.judge(none), `gate-branch: before signature wants at least 1 VIOLATION naming ${SLUG}`);
});

// --- E11 ci-run ----------------------------------------------------------------------------------------------------
let realLog = null;
function ciLog() {
  if (realLog === null) {
    const r = ciRun.readLog(ROOT);
    assert.ok(!r.code, `fixture: ${r.line}`);
    assert.equal(ciRun.judge(r.log, r).ok, true, "fixture: the real CI log is not green");
    realLog = r; // cached only once it passed, so one failing test does not poison the next
  }
  return realLog;
}

test("E11 ci-run (a): red when the gate job log shows KIT_TAG v3.1.1", () => {
  const r = ciLog();
  const broken = r.log.replaceAll("KIT_TAG: v3.3.0", "KIT_TAG: v3.1.1");
  assert.notEqual(broken, r.log, "fixture: KIT_TAG v3.3.0 not in the real log");
  redWith(ciRun.judge(broken, r), "ci-run: gate job ran with KIT_TAG v3.1.1, want v3.3.0");
});

test("E11 ci-run (b): red when the gate job log has no rules ran line", () => {
  const r = ciLog();
  const broken = r.log
    .split("\n")
    .filter((l) => !(l.startsWith("gate\t") && /\dZ pre-merge-check: rules ran=/.test(l)))
    .join("\n");
  assert.notEqual(broken, r.log, "fixture: rules ran line not in the real log");
  redWith(ciRun.judge(broken, r), "ci-run: gate job printed no rules ran line");
});
