#!/usr/bin/env bash
# E4 of sua-sau-gop-19a (AC-4): every CI check on the head of this branch's PR succeeded, none skipped, and the Postgres
# cells ran — at least one «e2e-db-phan …» and «cach-ly-bai-db». Row 19a merged while those cells were skipped on a draft
# PR; this is the measure that would have caught it. Red: any check not SUCCESS, or a required cell missing.
# Reads GitHub through `gh pr view` (GraphQL), as the batch asks of both machines.
set -uo pipefail
cd "$(dirname "$0")/../../.."
branch=$(git rev-parse --abbrev-ref HEAD)
git fetch -q origin main || { echo "ci-o-db: cannot fetch origin/main"; exit 1; }
if ! git merge-base --is-ancestor origin/main HEAD; then
  echo "ci-o-db: branch $branch does not contain origin/main"; exit 1
fi
json=$(gh pr view "$branch" --json headRefOid,statusCheckRollup) || { echo "ci-o-db: no PR for $branch"; exit 1; }
node -e '
const j = JSON.parse(process.argv[1]);
const head = process.argv[2];
if (j.headRefOid !== head) { console.log(`ci-o-db: PR head ${j.headRefOid} is not HEAD ${head}`); process.exit(1); }
const checks = (j.statusCheckRollup || []).map((c) => ({ name: c.name || c.context, ok: c.conclusion || c.state }));
let bad = 0;
for (const c of checks) { console.log(`${c.name} ${c.ok}`); if (c.ok !== "SUCCESS") bad++; }
if (!checks.some((c) => /^e2e-db-phan/.test(c.name))) { console.log("ci-o-db: no e2e-db-phan cell"); bad++; }
if (!checks.some((c) => c.name === "cach-ly-bai-db")) { console.log("ci-o-db: no cach-ly-bai-db cell"); bad++; }
if (bad) { console.log(`ci-o-db: ${bad} problem(s)`); process.exit(1); }
console.log(`ci-o-db: ${checks.length} checks SUCCESS on ${head}`);
' "$json" "$(git rev-parse HEAD)"
