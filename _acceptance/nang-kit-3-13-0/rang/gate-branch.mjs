// AC-7: the pre-merge gate on the branch, run as CI runs it with the kit KIT_TAG names. Before the owner signs, it stops
// and every stop names this record; after the signature, which the measure reads in the report, it stops nowhere. --signed
// asks for that second answer whatever the report says.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ciKit } from "./ci-tag.mjs";
import { cli, coreOf, isMain, repoRoot, rulesRan, runGate, saveRun } from "./kit.mjs";
import { NEW_KIT, RECORD, SLUG } from "./matrix.mjs";

export function isSigned(root) {
  try {
    return /^human_signoff: *["']?[^\s"'#]/m.test(readFileSync(join(root, RECORD, "evidence-report.md"), "utf8"));
  } catch {
    return false;
  }
}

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
    line: `gate-branch: kit ${NEW_KIT.tag} (KIT_TAG of ci.yml) ran ${ran} rules on HEAD against origin/main; ${stops.length} VIOLATION lines${signed ? " after the signature" : `, all naming ${SLUG}`}`,
  };
}

export async function measure({ root = repoRoot(), signed = isSigned(root) } = {}) {
  const out = await runGate(coreOf(ciKit(root)), root, ["--base", "origin/main"]);
  saveRun(signed ? "gate-branch-signed.txt" : "gate-branch.txt", out);
  return judge(out, { signed });
}

if (isMain(import.meta.url)) await cli(measure, process.argv.includes("--signed") ? { signed: true } : {});
