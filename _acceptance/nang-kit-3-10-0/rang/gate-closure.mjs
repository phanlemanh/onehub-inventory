// AC-5 (closure of the core): on the branch at HEAD, against origin/main, the pre-merge gate and the gate card of this
// record are run with three copies of the kit — v3.9.0 whole, v3.10.0 whole, and a copy of the v3.10.0 fetch with
// everything outside plugins/acceptance-gate deleted. All three print the same set of OK/VIOLATION lines with
// `rules ran` > 0, and the three cards are byte-identical: the gate and the card read only files of the core, and the
// core files they read did not change between the tags.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { cli, coreRoot, fetchKit, repoRoot, runGate, saveRun } from "./kit.mjs";
import { NEW_KIT, OLD_KIT, SLUG } from "./matrix.mjs";

export const KITS = {
  oldFull: `${OLD_KIT.tag} full`,
  newFull: `${NEW_KIT.tag} full`,
  coreOnly: `${NEW_KIT.tag} core-only`,
};

// A copy of the v3.10.0 fetch that keeps only plugins/acceptance-gate, in os.tmpdir(); remove() it in a finally.
export function makeCoreOnly() {
  const dir = mkdtempSync(join(tmpdir(), "nk3100-core-"));
  cpSync(coreRoot(NEW_KIT, fetchKit(NEW_KIT)), join(dir, NEW_KIT.core), { recursive: true });
  const top = readdirSync(dir);
  const plugins = readdirSync(join(dir, "plugins"));
  if (top.join() !== "plugins" || plugins.join() !== "acceptance-gate")
    throw new Error(`gate-closure: the core-only copy holds ${top.join(", ")} and plugins/${plugins.join(", plugins/")}`);
  return { core: join(dir, NEW_KIT.core), remove: () => rmSync(dir, { recursive: true, force: true }) };
}

// gate-card.js asks the record scanner with a time limit; under a loaded machine one card could run out and print
// another flag. All three kits read the same variable, so the cards are rendered with one wide limit.
export const SCAN_LIMIT_MS = "600000";

export function renderCard(core, root, slug = SLUG) {
  const r = spawnSync(process.execPath, [join(core, "scripts/gate-card.js"), "--root", root, "--slug", slug], {
    cwd: root,
    env: { ...process.env, ACCEPTANCE_SCAN_TIMEOUT_MS: SCAN_LIMIT_MS },
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return { status: r.status, html: r.stdout ?? "" };
}

export function verdictLines(out) {
  return out
    .split("\n")
    .filter((l) => /^(OK|VIOLATION)\b/.test(l))
    .sort();
}

export function rulesRan(out) {
  const m = out.match(/^pre-merge-check: rules ran=(\d+)/m);
  return m ? Number(m[1]) : 0;
}

// One run of each kit on `root`: {oldFull, newFull, coreOnly} -> {out, card}. `cores` overrides a kit's core folder.
export function runAll(root = repoRoot(), cores = {}) {
  const made = cores.coreOnly ? null : makeCoreOnly();
  try {
    const c = {
      oldFull: coreRoot(OLD_KIT, fetchKit(OLD_KIT)),
      newFull: coreRoot(NEW_KIT, fetchKit(NEW_KIT)),
      coreOnly: made?.core,
      ...cores,
    };
    return Object.fromEntries(
      Object.keys(KITS).map((k) => [k, { out: runGate(c[k], root, ["--base", "origin/main"]).out, card: renderCard(c[k], root) }]),
    );
  } finally {
    made?.remove();
  }
}

// runs: {oldFull, newFull, coreOnly} -> {out, card: {status, html}}.
export function judge(runs) {
  for (const [a, b] of [
    ["oldFull", "newFull"],
    ["newFull", "coreOnly"],
  ])
    if (verdictLines(runs[a].out).join("\n") !== verdictLines(runs[b].out).join("\n"))
      return { ok: false, line: `gate-closure: verdict lines differ between ${KITS[a]} and ${KITS[b]}` };
  for (const k of Object.keys(KITS)) if (!(rulesRan(runs[k].out) > 0)) return { ok: false, line: `gate-closure: kit ${KITS[k]} ran no rules` };
  const m = verdictLines(runs.newFull.out).length;
  if (m === 0) return { ok: false, line: "gate-closure: the gate printed no OK or VIOLATION line on HEAD" };
  for (const k of Object.keys(KITS))
    if (runs[k].card.status !== 0 || !runs[k].card.html)
      return { ok: false, line: `gate-closure: gate card of ${SLUG} did not render with kit ${KITS[k]} (exit ${runs[k].card.status})` };
  for (const [a, b] of [
    ["oldFull", "newFull"],
    ["newFull", "coreOnly"],
  ])
    if (runs[a].card.html !== runs[b].card.html)
      return { ok: false, line: `gate-closure: gate card of ${SLUG} differs between ${KITS[a]} and ${KITS[b]}` };
  return {
    ok: true,
    line: `gate-closure: on HEAD against origin/main, kit ${KITS.oldFull}, ${KITS.newFull} and ${KITS.coreOnly} print the same ${m} verdict lines (rules ran=${rulesRan(runs.newFull.out)}); gate cards of ${SLUG} byte-identical`,
  };
}

export async function measure({ root = repoRoot(), save = true } = {}) {
  const runs = runAll(root);
  if (save)
    for (const k of Object.keys(KITS)) {
      saveRun(`gate-closure-${k}.txt`, runs[k].out);
      saveRun(`gate-closure-${k}-card.html`, runs[k].card.html);
    }
  return judge(runs);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await cli(measure);
