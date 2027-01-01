// AC-10: every measure both ways. Each case is green on a sound input read from the real sources, and red with the message
// pinned in evals.yaml once the one thing the case names is broken.
//   node --test two-way.mjs                                       all cases
//   node --test --test-name-pattern='^keys/' two-way.mjs          the cases of one measure
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { after, describe, test } from "node:test";

import * as ciLine from "./ci-line.mjs";
import * as ciRun from "./ci-run.mjs";
import { ciKit, gateJob, readYaml } from "./ci-tag.mjs";
import * as daContent from "./da-content.mjs";
import * as daStates from "./da-states.mjs";
import * as gateBranch from "./gate-branch.mjs";
import * as gateControl from "./gate-control.mjs";
import * as kiemBanCai from "./kiem-ban-cai.mjs";
import * as kitDiff from "./kit-diff.mjs";
import * as keys from "./keys.mjs";
import {
  commitAll,
  coreOf,
  dropTemp,
  fetchDa,
  fetchKit,
  git,
  gitList,
  gitShow,
  lines,
  mergeBase,
  repoRoot,
  runGate,
  sh,
  short,
  tempDir,
  tempsLeft,
  workClone,
} from "./kit.mjs";
import {
  CASES,
  CI,
  CI_CHANGED,
  CI_PATCH,
  CONFIG,
  COPY_LIST,
  DA,
  GATE_STEP,
  KIT_CHANGED,
  NEW_KIT,
  NOTES,
  OLD_KIT,
  RECORD,
  SETTINGS,
  SETTINGS_CHANGED,
  SLUG,
  STAMP,
  THEME,
  TOOL,
  WAITING,
} from "./matrix.mjs";
import * as s4Args from "./s4-args.mjs";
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

// ---- Trees for the real gate: the records of main but one are left out, so a run takes seconds, not minutes ---------
// The one kept is the first signed record that main left stale only outside its `paths`, by the kit's own rule: stale
// under the scope «all», sound under «paths». Leaving the other records out moves their files too, so a record that
// names a file of another one does not fit.
const kept = once(() => {
  const { dungCayPaths, staleByPaths } = createRequire(import.meta.url)(join(coreOf(NEW_KIT), "lib/evidence-core.cjs"));
  const files = gitList(ROOT, "ls-tree", "-r", "--name-only", BASE);
  const tree = dungCayPaths(files);
  const found = gitList(ROOT, "ls-tree", "-d", "--name-only", `${BASE}:_acceptance`).find((slug) => {
    try {
      const report = base(`_acceptance/${slug}/evidence-report.md`);
      const pin = report.match(/^verified_commit: *"?([0-9a-f]{40})/m)[1];
      const moved = gitList(ROOT, "diff-tree", "-r", "--name-only", "--no-renames", pin, BASE).filter((f) => !f.startsWith("_acceptance/"));
      const leftOut = files.filter((f) => f.startsWith("_acceptance/") && !f.startsWith(`_acceptance/${slug}/`));
      const r = staleByPaths([...moved, ...leftOut], base(`_acceptance/${slug}/evals.yaml`), { prefix: "", cay: tree });
      return /^human_signoff: *\S/m.test(report) && r.apply && r.kept.length === 0 && moved.some((f) => f.startsWith("src/"));
    } catch {
      return false;
    }
  });
  assert.ok(found, "fixture: no record of main is stale only outside its paths");
  return found;
});
const trimmed = once(async () => {
  const dir = await workClone(BASE, { root: ROOT, main: BASE });
  for (const e of readdirSync(join(dir, "_acceptance"), { withFileTypes: true }))
    if (e.isDirectory() && e.name !== kept()) rmSync(join(dir, "_acceptance", e.name), { recursive: true });
  commitAll(dir, "main with one record");
  for (const ref of ["refs/heads/main", "refs/remotes/origin/main"]) git(dir, "update-ref", ref, "HEAD");
  return dir;
});
const copyOfTrimmed = async () => {
  const from = await trimmed();
  const dir = tempDir("tree");
  git(from, "clone", "-q", "--shared", from, dir);
  for (const ref of ["refs/heads/main", "refs/remotes/origin/main"]) git(dir, "update-ref", ref, "HEAD");
  return dir;
};
// The kept record brought in by the branch: the gate asks how old a record is only when the branch changes it.
const staleTree = once(async () => {
  const dir = await copyOfTrimmed();
  const record = `_acceptance/${kept()}`;
  rmSync(join(dir, record), { recursive: true });
  commitAll(dir, "main without the record");
  for (const ref of ["refs/heads/main", "refs/remotes/origin/main"]) git(dir, "update-ref", ref, "HEAD");
  git(dir, "checkout", "-q", "HEAD~1", "--", record);
  commitAll(dir, "the branch brings the record");
  return dir;
});
const patched = async () => {
  const dir = await copyOfTrimmed();
  writeFileSync(join(dir, SETTINGS), swap(readFileSync(join(dir, SETTINGS), "utf8"), SETTINGS_CHANGED.from, SETTINGS_CHANGED.to));
  execFileSync("git", ["-C", dir, "apply", join(ROOT, CI_PATCH)]);
  return dir;
};
// The branch as it stands before the owner signs: both pins and this record, without a report.
const branch = once(async () => {
  const dir = await patched();
  cpSync(join(ROOT, RECORD), join(dir, RECORD), { recursive: true });
  rmSync(join(dir, RECORD, "evidence-report.md"), { force: true });
  const contract = join(dir, RECORD, "contract.md");
  writeFileSync(contract, readFileSync(contract, "utf8").replace(/^status: .*$/m, "status: implemented"));
  commitAll(dir, "the branch");
  return dir;
});
const noRecord = once(async () => {
  const dir = await patched();
  commitAll(dir, "the pins without a record");
  return dir;
});
const gateOn = async (dir, core = coreOf(NEW_KIT)) => runGate(core, await dir(), ["--base", "origin/main"]);
const gateRuns = once(async () => gateControl.runAll(await trimmed(), await branch()));
const branchGate = once(() => gateOn(branch));

after(() => {
  for (const dir of tempsLeft()) dropTemp(dir);
  assert.deepEqual(tempsLeft(), []);
});

test("every pair of the matrix has exactly one case", () => {
  assert.equal(missingCase(defined), null);
  assert.equal(missingCase(without(defined, "keys/no-dot")), "two-way: no case for keys/no-dot");
});

// The three groups share no input, so they run side by side; within a group the limit is its own.
describe("both ways", { concurrency: 3 }, () => {
  describe("read", { concurrency: 4 }, () => {
    // ---- E1 ----
    const sound1 = once(() => ({
      text: swap(base(SETTINGS), SETTINGS_CHANGED.from, SETTINGS_CHANGED.to),
      baseText: base(SETTINGS),
      market: settings.kitMarketplace(fetchKit(NEW_KIT)),
    }));
    const e1 = (name, edit, message) =>
      kase("settings", name, () => {
        green(settings.judge(sound1()));
        red(settings.judge({ ...sound1(), text: edit(sound1().text) }), message);
      });
    e1("base", () => base(SETTINGS), "settings: marketplace not pinned to v3.12.0");
    e1(
      "second-line",
      (t) => swap(t, '"design@knowledge-work-plugins": true', '"design@knowledge-work-plugins": false'),
      "settings: differs from origin/main in 2 lines",
    );
    e1(
      "plugin-off",
      (t) => swap(t, '"knowledge@delivery-loop": true', '"knowledge@delivery-loop": false'),
      "settings: plugins on differ from the kit v3.12.0 marketplace",
    );

    // ---- E2 ----
    const sound2 = once(() => ({ lsRemote: `${NEW_KIT.sha}\trefs/tags/${NEW_KIT.tag}\n`, ...tag.readKit(fetchKit(NEW_KIT)) }));
    const e2 = (name, change, message, code) =>
      kase("tag", name, () => {
        green(tag.judge(sound2()));
        red(tag.judge({ ...sound2(), ...change() }), message, code);
      });
    e2("tree", () => ({ tree: tag.readKit(fetchKit(OLD_KIT)).tree }), `tag: plugins tree of v3.12.0 is ${OLD_KIT.tree}, want ${NEW_KIT.tree}`);
    e2(
      "commit",
      () => ({ lsRemote: `${"0".repeat(40)}\trefs/tags/v3.12.0\n${OLD_KIT.sha}\trefs/tags/v3.12.0^{}\n` }),
      `tag: v3.12.0 points at ${OLD_KIT.sha}, want ${NEW_KIT.sha}`,
    );
    e2("missing", () => ({ lsRemote: "" }), "tag: v3.12.0 not found on GitHub", 2);
    e2(
      "version",
      () => ({ versions: { ...sound2().versions, "acceptance-gate": tag.readKit(fetchKit(OLD_KIT)).versions["acceptance-gate"] } }),
      "tag: acceptance-gate is 3.10.0, want 3.12.0",
    );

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
    e3("base", () => ({ text: base(CI) }), "ci-line: KIT_TAG of the gate job is v3.10.0, want v3.12.0");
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
      "ci-line: KIT_TAG v3.12.0 sits outside the gate job",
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
        "kiem-ban-cai: kiem-ban-cai.mjs of v3.12.0 --ref v3.12.0 exit 1",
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
    e5(
      "matrix",
      ({ changed }) => ({ changed: [...changed, `${NEW_KIT.core}/scripts/recheck-evidence.cjs`].sort() }),
      "kit-diff: changed files differ from the matrix",
    );
    e5("contract", ({ rows }) => ({ rows: without(rows, KIT_CHANGED[3]) }), "kit-diff: contract table differs from the matrix");
    e5(
      "mailbox",
      () => ({
        config: readYaml(swap(readFileSync(join(ROOT, CONFIG), "utf8"), "\nfeature_loop:\n", "\nfeature_loop:\n  tin_hieu:\n    nguon: docs/tin-hieu\n")),
      }),
      "kit-diff: _acceptance/config.yaml declares tin_hieu",
    );
    e5(
      "copy",
      ({ repoFiles }) => ({ repoFiles: [...repoFiles, COPY_LIST.added] }),
      "kit-diff: repo carries a copy of lib/khoa-mac-dinh.cjs from INIT-CI-COPY-LIST",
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
    e5(
      "executor",
      ({ executors: [first, ...rest] }) => ({ executors: [{ ...first, new: `${first.new}\n` }, ...rest] }),
      "kit-diff: executor file scripts/product-map.mjs differs between v3.10.0 and v3.12.0",
    );

    // ---- E6 ----
    const kits = () => [fetchKit(OLD_KIT), fetchKit(NEW_KIT)];
    const sound6 = once(() => keys.readInput(ROOT, ...kits()));
    const e6 = (name, change, message) =>
      kase("keys", name, async () => {
        const input = await sound6();
        green(keys.judge(input));
        red(keys.judge({ ...input, ...(await change(input)) }), message);
      });
    const config = (edit) => async (input) => {
      const text = edit(input.config);
      assert.notEqual(text, input.config, "fixture: the config did not change");
      return { config: text, ...(await keys.readKeys(text, fetchKit(NEW_KIT))) };
    };
    const macbook = "docs/plan/dot-macbook/dieu-phoi.config.json";
    const dot = (edit) => async () => {
      const pkg = JSON.parse(readFileSync(join(ROOT, macbook), "utf8"));
      edit(pkg);
      return { dots: await keys.readDots(ROOT, ...kits(), { [macbook]: JSON.stringify(pkg) }) };
    };
    e6(
      "default-on",
      config((t) => t.replace(/^ {2}red_on_base:.*\n/m, "")),
      "keys: on by default: cung_luot_khi_vat_khong_doi, red_on_base; want only cung_luot_khi_vat_khong_doi",
    );
    e6(
      "declared-off",
      config((t) => swap(t, "\nfeature_loop:\n", "\nfeature_loop:\n  cung_luot_khi_vat_khong_doi: false\n")),
      "keys: cung_luot_khi_vat_khong_doi is false from the repo, want true from the default",
    );
    e6(
      "stale-scope",
      config((t) => t.replace(/^( {2}stale_scope:) paths/m, "$1 all")),
      "keys: stale_scope is all, want paths",
    );
    e6(
      "comment",
      config((t) => `${t}# one more line\n`),
      "keys: _acceptance/config.yaml differs from origin/main",
    );
    e6(
      "dot-unknown-key",
      dot((p) => (p.khoa_la = 1)),
      `keys: ${macbook} fails the config check of dispatch v3.10.0`,
    );
    // Both kits take the key, so only the measure's own rule can turn red here.
    e6(
      "dot-new-key",
      dot((p) => (p.suc_khoe.dot_dung_phut = 30)),
      `keys: ${macbook} declares suc_khoe.dot_dung_phut`,
    );
    e6("no-dot", async () => ({ dots: await keys.readDots(tempDir("empty"), ...kits()) }), "keys: no dot package under docs/plan, want at least 1");

    // ---- E10 ----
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
    const movedLog = once(() => mainLog().replace(/^(gate\t[^\n]*\sKIT_TAG:\s*)v3\.10\.0\s*$/gm, `$1${NEW_KIT.tag}`));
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
      green(ciRun.judge(movedLog()));
      red(ciRun.judge(mainLog()), "ci-run: gate job ran with KIT_TAG v3.10.0, want v3.12.0");
    });
    kase("ci-run", "no-rules-line", () => {
      green(ciRun.judge(movedLog()));
      red(ciRun.judge(movedLog().replace(/^gate\t[^\n]*Z pre-merge-check: rules ran=\d[^\n]*\n/gm, "")), "ci-run: gate job printed no rules ran line");
    });

    // ---- E12 ----
    // Each break is a real commit on a clone, made in the index alone: the measure reads git, not files on disk.
    const sound12 = once(() => daContent.readInput(ROOT, fetchDa()));
    const bare = () => {
      const dir = tempDir("bare");
      git(ROOT, "clone", "-q", "--shared", "--no-checkout", ROOT, dir);
      git(dir, "update-ref", "--no-deref", "HEAD", git(ROOT, "rev-parse", "HEAD"));
      git(dir, "update-ref", "refs/remotes/origin/main", git(ROOT, "rev-parse", "origin/main"));
      git(dir, "remote", "set-url", "origin", git(ROOT, "remote", "get-url", "origin"));
      git(dir, "read-tree", "HEAD");
      return dir;
    };
    const commitText = (dir, files) => {
      for (const [file, text] of Object.entries(files)) {
        const blob = execFileSync("git", ["-C", dir, "hash-object", "-w", "--stdin"], { input: text, encoding: "utf8" }).trim();
        git(dir, "update-index", "--add", "--cacheinfo", `100644,${blob},${file}`);
      }
      const made = execFileSync(
        "git",
        ["-C", dir, "-c", "user.name=nk3120", "-c", "user.email=nk3120@example.invalid", "commit-tree", "-p", "HEAD", "-m", "a break", git(dir, "write-tree")],
        { encoding: "utf8" },
      ).trim();
      git(dir, "update-ref", "--no-deref", "HEAD", made);
      return made;
    };
    const head = (file) => gitShow(ROOT, "HEAD", file);
    const e12 = (name, file, edit, message) =>
      kase("da-content", name, () => {
        green(daContent.judge(sound12()));
        const dir = bare();
        const text = edit(head(file));
        assert.notEqual(text, head(file), "fixture: the file did not change");
        commitText(dir, { [file]: text });
        const input = daContent.readInput(dir, fetchDa());
        red(daContent.judge(input), typeof message === "string" ? message : message(input));
      });
    e12(
      "tool-byte",
      `${TOOL}/yaml.mjs`,
      (t) => `${t}\n`,
      ({ tool }) => `da-content: tools/design-assembly is tree ${tool.tree}, want ${DA.toolTree}`,
    );
    e12("stamp", STAMP, (t) => swap(t, DA.version, DA.from), "da-content: the stamp says 0.142.0, want 0.145.0");
    e12("gate-step", GATE_STEP, (t) => `${t}# one more line\n`, "da-content: mk/design-assembly.mk is not the gate step of 0.145.0");
    e12(
      "notes",
      NOTES,
      (t) =>
        t
          .split(/^(?=## )/m)
          .slice(0, -1)
          .join(""),
      "da-content: design/release-notes.md is not the merge-base file plus one entry",
    );
    e12(
      "theme",
      THEME,
      (t) => {
        const theme = JSON.parse(t);
        theme.checks[DA.addedCheck.decision] = theme.checks[DA.addedCheck.decision].filter((c) => c.kind !== "release-notes");
        return `${JSON.stringify(theme, null, 2)}\n`;
      },
      "da-content: design/theme.json changes more than template-use",
    );
    e12("outside", "README.md", (t) => `${t}\n`, "da-content: the branch changes README.md, outside the matrix");
    kase("da-content", "both-parts", () => {
      green(daContent.judge(sound12()));
      const dir = bare();
      // One commit changes a file of each part, then each file goes back in a commit of its own: only the first is mixed.
      const mixed = commitText(dir, { [SETTINGS]: `${head(SETTINGS)}\n`, [STAMP]: `${head(STAMP)}\n` });
      commitText(dir, { [SETTINGS]: head(SETTINGS) });
      commitText(dir, { [STAMP]: head(STAMP) });
      red(daContent.judge(daContent.readInput(dir, fetchDa())), `da-content: commit ${short(mixed)} changes both parts`);
    });
    kase("da-content", "plugin-tree", () => {
      green(daContent.judge(sound12()));
      const other = "f".repeat(40);
      red(daContent.judge(sound12(), { ...DA, pluginTree: other }), `da-content: plugins/design-assembly at 8e231503 is tree 0379cf8f2d1c, want ${other}`);
    });
  });

  // ---- E13: the design gate itself runs here, two copies at most at a time ----------------------------------------------
  describe("design gate", { concurrency: 2 }, () => {
    const sources = () => ({ kitDir: fetchKit(NEW_KIT), daDir: fetchDa() });
    const clone = (rev = "HEAD") => workClone(rev, { root: ROOT, tool: true });
    const sound13 = once(async () => {
      const [baseDir, headDir] = await Promise.all([clone(BASE), clone()]);
      return { baseDir, sides: await daStates.readInput(baseDir, headDir, sources()) };
    });
    // Break one file in a copy, read again the one thing it reaches, and keep the rest of the sound sides.
    const e13 = (name, copy, file, edit, reread, message) =>
      kase("da-states", name, async () => {
        const {
          baseDir,
          sides: [b, h],
        } = await sound13();
        green(daStates.judge(b, h));
        const dir = await copy();
        const at = typeof file === "string" ? file : file(h);
        const text = readFileSync(join(dir, at), "utf8");
        const broken = edit(text);
        assert.notEqual(broken, text, "fixture: the file did not change");
        writeFileSync(join(dir, at), broken);
        red(
          daStates.judge({ ...b, ...(await reread.base?.(baseDir, dir)) }, { ...h, ...(await reread.head(dir)) }),
          typeof message === "string" ? message : message(at),
        );
      });
    const node = (dir, ...args) => sh(process.execPath, args, { cwd: dir });
    const theme = (edit) => (text) => {
      const t = JSON.parse(text);
      edit(t.checks);
      return `${JSON.stringify(t, null, 2)}\n`;
    };
    const checks = `${TOOL}/check.mjs`;
    // The tool and the questions alone: all that the mark and the problems of a question need.
    const toolOnly = () => {
      const dir = tempDir("waiting");
      for (const part of [TOOL, WAITING]) {
        mkdirSync(dirname(join(dir, part)), { recursive: true });
        cpSync(join(ROOT, part), join(dir, part), { recursive: true });
      }
      return dir;
    };
    const asked = {
      base: async (baseDir, dir) => ({ marks: await daStates.questions(baseDir, dir) }),
      head: async (dir) => ({ questions: await daStates.questions(dir) }),
    };

    e13(
      "check-dropped",
      clone,
      THEME,
      theme((c) => (c["ledger-shapes"] = c["ledger-shapes"].filter((x) => x.kind !== "template-use"))),
      { head: async (dir) => ({ gate: daStates.readGate(await node(dir, checks)) }) },
      "da-states: the gate holds 47 checks at HEAD, want 48",
    );
    e13(
      "decision-unheld",
      clone,
      THEME,
      theme((c) => delete c["raw-table"]),
      { head: async (dir) => daStates.readRate((await node(dir, checks, "--rate")).out) },
      "da-states: raw-table is held at the merge-base and claimed at HEAD",
    );
    e13(
      "audit",
      clone,
      "design/decisions.yaml",
      (t) => t.replace(/^ {2}- id: error-copy\n(?: {4}.*\n)+/m, ""),
      { head: async (dir) => ({ coverage: await daStates.readAudit(dir, fetchDa()) }) },
      "da-states: the audit coverage differs",
    );
    e13(
      "mark",
      toolOnly,
      `${TOOL}/waiting.mjs`,
      (t) => swap(t, "!(SHOWN.includes(key) && row?.[key] === undefined)", "true"),
      asked,
      "da-states: the mark of design/waiting/",
    );
    e13(
      "problem",
      toolOnly,
      (h) => h.questions.find((q) => JSON.parse(readFileSync(join(ROOT, q.file), "utf8")).recommendation).file,
      (t) => JSON.stringify({ ...JSON.parse(t), recommendation: "" }, null, 2),
      asked,
      (file) => `da-states: ${file} has a problem at HEAD`,
    );
    e13(
      "reader",
      clone,
      `${TOOL}/screen-facts.mjs`,
      (t) =>
        swap(
          t,
          "const result = factsOf(call.target, call.screens, call.keys);",
          'const result = factsOf(call.target, call.screens, call.keys);\n  result.screens.push({ ...result.screens[0], id: "one-more" });',
        ),
      { head: async (dir) => ({ readers: await daStates.readers(dir, fetchKit(NEW_KIT)) }) },
      "da-states: so-man.cjs of kit v3.12.0 prints differently at HEAD",
    );
  });

  // ---- The cases that run the kit's own gate or builder, one after another -----------------------------------------------
  describe("kit commands", { concurrency: 1 }, () => {
    // ---- E7 ----
    const e7 = (name, change, message) =>
      kase("gate-control", name, async () => {
        const runs = await gateRuns();
        green(gateControl.judge(runs));
        red(gateControl.judge(await change(runs)), typeof message === "string" ? message : message(runs));
      });
    const firstOk = (out) => gateControl.verdicts(out).find((l) => l.startsWith("OK"));
    e7(
      "main-line",
      (r) => ({ ...r, base: { ...r.base, new: swap(r.base.new, `${firstOk(r.base.new)}\n`, "") } }),
      (r) => `gate-control: verdict lines on origin/main differ (only v3.10.0: ${firstOk(r.base.old)}`,
    );
    e7(
      "head-line",
      (r) => ({ ...r, head: { ...r.head, new: `VIOLATION [x]: one more\n${r.head.new}` } }),
      "gate-control: verdict lines on HEAD differ between v3.10.0 full and v3.12.0 full",
    );
    e7(
      "no-rules",
      (r) => ({ ...r, head: { ...r.head, new: r.head.new.replace(/rules ran=\d+/, "rules ran=0") } }),
      "gate-control: kit v3.12.0 full ran no rules",
    );
    e7(
      "card",
      (r) => ({ ...r, cards: { ...r.cards, core: `${r.cards.core} ` } }),
      "gate-control: gate card differs between v3.12.0 full and v3.12.0 core-only",
    );
    // A gate that reads one file beside acceptance-gate: the whole kit still gives the same lines, the core alone fails.
    e7(
      "outside-core",
      async (r) => {
        const kit = tempDir("kit");
        cpSync(join(fetchKit(NEW_KIT), "plugins"), join(kit, "plugins"), { recursive: true });
        const gate = join(kit, NEW_KIT.core, "scripts/pre-merge-check.sh");
        writeFileSync(
          gate,
          swap(readFileSync(gate, "utf8"), "\n", '\ncat "$(dirname "${BASH_SOURCE[0]}")/../../feature-loop/.claude-plugin/plugin.json" >/dev/null || exit 2\n'),
        );
        const [, core] = gateControl.coreOnly(join(kit, NEW_KIT.core));
        const run = async (c) => runGate(c, await branch(), ["--base", "origin/main", "--recheck-all"]);
        const [whole, alone] = await Promise.all([run(join(kit, NEW_KIT.core)), run(core)]);
        green(gateControl.judge({ ...r, head: { ...r.head, new: whole } }), "the changed gate with the whole kit");
        return { ...r, head: { ...r.head, core: alone } };
      },
      "gate-control: verdict lines on HEAD differ between v3.12.0 full and v3.12.0 core-only",
    );
    kase("gate-control", "stale-fixture", async () => {
      const on = "the stale fixture";
      const [, core] = gateControl.coreOnly();
      rmSync(join(core, COPY_LIST.added));
      const [old, sound, lacking] = await Promise.all([coreOf(OLD_KIT), coreOf(NEW_KIT), core].map((c) => gateOn(staleTree, c)));
      assert.equal(gateControl.pairProblem(on, [OLD_KIT.tag, old], [NEW_KIT.tag, sound]), null);
      assert.ok(firstOk(sound)?.startsWith(`OK [${kept()}]`), `fixture: ${kept()} is not OK: ${gateControl.verdicts(sound).join(" | ").slice(0, 300)}`);
      const problem = gateControl.pairProblem(on, [NEW_KIT.tag, sound], ["without the file", lacking]);
      assert.equal(`gate-control: ${problem?.[0]}`, "gate-control: verdict lines on the stale fixture differ");
      assert.match(lacking, new RegExp(`^VIOLATION \\[${kept()}\\]: evidence is stale`, "m"));
    });

    // ---- E9 ----
    kase("gate-branch", "no-record", async () => {
      green(gateBranch.judge(await branchGate()));
      red(gateBranch.judge(await gateOn(noRecord)), `gate-branch: VIOLATION not naming ${SLUG}`);
    });
    kase("gate-branch", "signed", async () => {
      green(gateBranch.judge(await branchGate()));
      red(gateBranch.judge(await branchGate(), { signed: true }), "gate-branch: --signed wants 0 VIOLATION");
    });
    kase("gate-branch", "other-tag", async () => {
      const dir = await branch();
      assert.equal(ciKit(dir), NEW_KIT);
      const other = tempDir("tag");
      mkdirSync(dirname(join(other, CI)), { recursive: true });
      writeFileSync(join(other, CI), swap(readFileSync(join(dir, CI), "utf8"), CI_CHANGED.to, "KIT_TAG: v9.9.9"));
      assert.throws(() => ciKit(other), { message: "ci-tag: KIT_TAG of the gate job is v9.9.9, want v3.12.0" });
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
    const sound8 = once(() => s4Args.readInput(ROOT, fetchKit(OLD_KIT), fetchKit(NEW_KIT)));
    const e8 = (name, change, message, code) =>
      kase("s4-args", name, async () => {
        const input = await sound8();
        green(s4Args.judge(input));
        red(s4Args.judge({ ...input, ...change(input) }), message, code);
      });
    const newArgs = (which, change) => (input) => ({
      [which]: { ...input[which], new: { ...input[which].new, args: { ...input[which].new.args, ...change(input[which].new.args, input) } } },
    });
    e8(
      "suites",
      newArgs("fresh", (a) => ({ suiteCommands: a.suiteCommands.slice(1) })),
      "s4-args: args differ at suiteCommands",
    );
    e8(
      "evals",
      newArgs("fresh", (a) => ({ evals: a.evals.slice(1) })),
      "s4-args: args differ at evals",
    );
    e8(
      "extra-key",
      newArgs("fresh", () => ({ khoa_la: 1 })),
      "s4-args: args differ at khoa_la",
    );
    e8(
      "stale-main",
      newArgs("stale", (_, input) => ({ diffBase: input.staleSha })),
      "s4-args: v3.12.0 takes diffBase from the stale local main",
    );
    e8("exit", ({ fresh }) => ({ fresh: { ...fresh, new: { status: 2, args: null, err: "" } } }), "s4-args: s4-args.mjs of v3.12.0 exit 2");
    e8("batch", () => ({ batch: true }), "s4-args: this tree is inside a batch", 2);
  });
});
