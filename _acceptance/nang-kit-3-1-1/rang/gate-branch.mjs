// AC-7: the pre-merge gate on the branch with the kit CI fetches (KIT_TAG of ci.yml, v3.1.1). It must run rules; before
// signature at least one stop and every stop names this record; with --signed (S5, after the Evidence gate) no stop.
import { fileURLToPath } from "node:url";

import { ciKit } from "./ci-tag.mjs";
import { atHead, cli, coreRoot, fetchKit, runGate, saveRun, short } from "./kit.mjs";
import { SLUG } from "./matrix.mjs";

export function judge(out, { signed = false, tag = "?" } = {}) {
  const ran = Number(out.match(/^pre-merge-check: rules ran=(\d+)/m)?.[1] ?? 0);
  if (!ran) return { ok: false, line: "gate-branch: no rules ran" };
  const stops = out.split("\n").filter((l) => l.startsWith("VIOLATION"));
  if (signed && stops.length)
    return { ok: false, line: `gate-branch: --signed wants 0 VIOLATION, got ${stops.length}: ${stops[0].slice(0, 200)}` };
  const prefix = `VIOLATION [${SLUG}]: `;
  const bad = stops.find((l) => !l.startsWith(prefix));
  if (bad) return { ok: false, line: `gate-branch: VIOLATION not naming ${SLUG}: ${bad.slice(0, 200)}` };
  if (!signed && stops.length === 0)
    return { ok: false, line: `gate-branch: before signature wants at least 1 VIOLATION naming ${SLUG}` };
  return {
    ok: true,
    line: `gate-branch: kit ${tag} (KIT_TAG of ci.yml) ran ${ran} rules on HEAD against origin/main; ${stops.length} VIOLATION lines, all naming ${SLUG}`,
  };
}

function run(root, base, signed, save) {
  const kit = ciKit(root);
  const core = coreRoot(kit, fetchKit(kit));
  const { out } = runGate(core, root, ["--base", base]);
  if (save) saveRun(signed ? "gate-branch-signed.txt" : "gate-branch.txt", out);
  return judge(out, { signed, tag: kit.tag });
}

// With no root: the fixed range of PR #118 (luat-cham-va-bai-do-hong, class C1), the gate in a worktree at the PR head (dinh) with --base the PR base (goc).
// A root (a probe tree of the two-way tests) must come with its own base; there is no default base.
export async function measure({ root, base, signed = false, save = true } = {}) {
  if (root === undefined)
    return atHead((dir, { goc, dinh }) => {
      const r = run(dir, goc, signed, save);
      return { ...r, line: [].concat(r.line, `gate-branch: range ${short(goc)}...${short(dinh)} of PR #118 from rang/khoang.txt (HEAD = dinh, base = goc)`) };
    });
  if (!base) throw new Error("gate-branch: a root without a base; pass the base of the probe explicitly");
  return run(root, base, signed, save);
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  await cli(measure, { signed: process.argv.includes("--signed") });
