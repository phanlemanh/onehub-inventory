// AC-4: a T3 record still needs the owner's Gate 2 signature after the policy change.
//   - The gate CI runs is the kit tag ci.yml pins, and that kit's pre-merge-check.sh, the scripts it
//     names and its lib/ never read governance/ or the autonomy policy: the tier cannot reach it.
//   - _acceptance/config.yaml at HEAD still asks a signature for T3, and identity code is T3 there
//     while tools/autonomy.py now ranks it low.
//   - On a copy of the merge of a signed T3 record (PR #143) the gate is clean; the same copy with
//     the signature blanked is blocked with the kit's own message.
// --kit <dir> stands in for the kit (a broken copy in two-way.mjs).
// Usage: node signoff-still.mjs [--root <dir>] [--kit <dir>]

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { autonomy, broken, commitAll, kitRoot, root, run, show, verdict, worktree, yaml } from "./lib.mjs";
import { KIT_TAG, SIGNED_MERGE, SIGNED_SLUG, UNSIGNED_MESSAGE } from "./matrix.mjs";

const NAME = "signoff-still";
const dir = root();
const problems = [];
let copy = null;

try {
  const ci = readFileSync(join(dir, ".github/workflows/ci.yml"), "utf8");
  const tag = ci.match(/KIT_TAG:\s*(\S+)/)?.[1];
  if (tag !== KIT_TAG) problems.push(`ci.yml pins kit ${tag}, expected ${KIT_TAG}`);
  const kit = kitRoot(dir);
  const version = JSON.parse(readFileSync(join(kit, ".claude-plugin/plugin.json"), "utf8")).version;
  if (`v${version}` !== KIT_TAG) problems.push(`the kit here is ${version}, CI runs ${KIT_TAG}`);

  const gateScript = readFileSync(join(kit, "scripts/pre-merge-check.sh"), "utf8");
  const named = [...new Set(gateScript.match(/(?:scripts|lib)\/[A-Za-z0-9_.-]+\.(?:cjs|mjs|js|sh)/g) ?? [])];
  const files = ["scripts/pre-merge-check.sh", ...named, ...readdirSync(join(kit, "lib")).map((f) => `lib/${f}`)];
  const readers = [...new Set(files)].filter((f) => {
    try {
      return /autonomy|governance\//.test(readFileSync(join(kit, f), "utf8"));
    } catch {
      return false;
    }
  });
  if (readers.length > 0) problems.push(`the gate reads the policy: ${readers.join(", ")}`);

  const config = yaml(show(dir, "HEAD", "_acceptance/config.yaml") ?? "");
  if (!(config.signoff?.required_for ?? []).includes("T3")) problems.push("_acceptance/config.yaml no longer asks a signature for T3");
  if (!(config.risk_tiers?.t3_paths ?? []).includes("src/modules/identity/**")) problems.push("identity code is no longer T3");
  const idTier = autonomy(dir, "--files", "src/modules/identity/with-company.ts").json?.tier;

  copy = worktree(dir, SIGNED_MERGE);
  const gate = (base) => run("bash", [join(kit, "scripts/pre-merge-check.sh"), ".", "--base", base], { cwd: copy.dir });
  const signed = gate(`${SIGNED_MERGE}^1`);
  const so = signed.out + signed.err;
  if (signed.code !== 0 || !/^pre-merge-check: clean$/m.test(so)) {
    problems.push(`the signed record of #143 is not clean (exit ${signed.code}): ${so.split("\n").find((l) => l.startsWith("VIOLATION")) ?? ""}`);
  }
  const report = join(copy.dir, `_acceptance/${SIGNED_SLUG}/evidence-report.md`);
  const text = readFileSync(report, "utf8");
  if (!/^human_signoff: \S/m.test(text)) problems.push("the record of #143 carries no signature to blank");
  writeFileSync(report, text.replace(/^human_signoff: .*$/m, "human_signoff: "));
  commitAll(copy.dir, "docs: blank the signature");
  const unsigned = gate(`${SIGNED_MERGE}^1`);
  const uo = unsigned.out + unsigned.err;
  if (unsigned.code === 0 || !uo.includes(`VIOLATION [${SIGNED_SLUG}]`) || !uo.includes(UNSIGNED_MESSAGE)) {
    problems.push(`the gate lets the unsigned record through (exit ${unsigned.code}, no "${UNSIGNED_MESSAGE}")`);
  }
  var line = `kit ${KIT_TAG} reads no policy (${files.length} files), config asks T3 a signature, identity code is T3 there and ${idTier} in the policy; the signed record of #143 is clean and blocked with "${UNSIGNED_MESSAGE}" once the signature is blanked`;
} catch (err) {
  copy?.remove();
  broken(NAME, err);
}
copy?.remove();

verdict(NAME, problems, line);
