#!/usr/bin/env bash
# E8 (AC-8): the whole browser suite at four sizes, then two checks against the base 51ea28c0a. The callers are the files
# that import the shared waits (24 at the base: 9 in tests/e2e, 15 in tests/e2e-db). None of them may change except
# settle.spec.ts, and every test of theirs must be in the Playwright report as passed. tests/e2e-db needs this lane's
# DB first (make db-up DB_LANE=a DB_PORT=5583). Run from the repository root, on a mini slot.
set -uo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1 ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
BASE=51ea28c0a
OUT=.acceptance-runs/cho-ngan-mo-xong-that/tron-bo
mkdir -p "$OUT"

callers=$(git grep -l 'e2e_templates/settle' "$BASE" -- tests | sed "s/^$BASE://")
echo "noi goi o goc: $(printf '%s\n' "$callers" | wc -l | tr -d ' ') tep"
printf '%s\n' "$callers"

bad=0
for f in $(git diff --name-only "$BASE"..HEAD -- $callers); do
  [ "$f" = tests/e2e/settle.spec.ts ] && continue
  echo "tep goi ham doi: $f" >&2
  bad=1
done

PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e2e.json" npx playwright test --reporter=json,line; e1=$?
PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e2e-db.json" npx playwright test -c playwright.db.config.ts \
  $(printf '%s\n' "$callers" | grep '^tests/e2e-db/') --reporter=json,line; e2=$?
echo "make e2e: ma thoat $e1 · e2e-db (noi goi): ma thoat $e2"

node - "$OUT/e2e.json" "$OUT/e2e-db.json" $callers <<'JS' || bad=1
const [, , a, b, ...callers] = process.argv;
const fs = require("node:fs");
const results = new Map();
const walk = (suite, file) => {
  const f = suite.file ? suite.file : file;
  for (const s of suite.specs ?? [])
    for (const t of s.tests ?? [])
      for (const r of t.results ?? []) {
        const key = `${f} › ${s.title} [${t.projectName}]`;
        results.set(key, (results.get(key) ?? []).concat(r.status));
      }
  for (const c of suite.suites ?? []) walk(c, f);
};
for (const p of [a, b]) if (fs.existsSync(p)) for (const s of JSON.parse(fs.readFileSync(p, "utf8")).suites) walk(s, "");
let red = 0;
for (const caller of callers) {
  const name = caller.replace(/^tests\/e2e(-db)?\//, "");
  const mine = [...results].filter(([k]) => k.startsWith(`${name} ›`));
  if (mine.length === 0) { console.error(`khong co bai nao trong bao cao: ${caller}`); red += 1; }
  for (const [k, st] of mine) if (st.at(-1) !== "passed") { console.error(`do: ${k} (${st.join(",")})`); red += 1; }
}
console.log(`bai cua noi goi trong bao cao: ${[...results].filter(([k]) => callers.some((c) => k.startsWith(c.replace(/^tests\/e2e(-db)?\//, "") + " ›"))).length}`);
process.exit(red === 0 ? 0 : 1);
JS
[ "$e1" -eq 0 ] && [ "$e2" -eq 0 ] && [ "$bad" -eq 0 ]
