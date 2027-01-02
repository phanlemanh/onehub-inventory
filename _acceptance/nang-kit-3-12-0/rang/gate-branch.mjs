// AC-9: the pre-merge gate on the branch, run as CI runs it with the kit KIT_TAG names. Before the owner signs, it stops
// and every stop names this record; with --signed, after the signature, it stops nowhere.
import { ciKit } from "./ci-tag.mjs";
import { cli, coreOf, isMain, repoRoot, rulesRan, runGate, saveRun } from "./kit.mjs";
import { NEW_KIT, SLUG } from "./matrix.mjs";

export function judge(out, { signed = false } = {}) {
  const red = (what) => ({ ok: false, line: `gate-branch: ${what}` });
  const ran = rulesRan(out);
  if (ran === 0) return red("no rules ran");
  const stops = out.split("\n").filter((l) => l.startsWith("VIOLATION"));
  if (signed && stops.length > 0) return red(`--signed wants 0 VIOLATION, got ${stops.length}: ${stops[0].slice(0, 200)}`);
  const other = stops.find((l) => !l.startsWith(`VIOLATION [${SLUG}]`));
  if (other) return red(`VIOLATION not naming ${SLUG}: ${other.slice(0, 200)}`);
  if (!signed && stops.length === 0) return red(`before signature wants at least 1 VIOLATION naming ${SLUG}`);
  return {
    ok: true,
    line: `gate-branch: kit ${NEW_KIT.tag} (KIT_TAG of ci.yml) ran ${ran} rules on HEAD against origin/main; ${stops.length} VIOLATION lines, all naming ${SLUG}`,
  };
}

export async function measure({ root = repoRoot(), signed = false } = {}) {
  const out = await runGate(coreOf(ciKit(root)), root, ["--base", "origin/main"]);
  saveRun(signed ? "gate-branch-signed.txt" : "gate-branch.txt", out);
  return judge(out, { signed });
}

if (isMain(import.meta.url)) await cli(measure, { signed: process.argv.includes("--signed") });
