#!/usr/bin/env bash
# E8 (AC-8): the whole browser suite at four sizes, then two checks against the base: main as merged into this branch
# (8fbb9dbbb, the head of #411; 40202dc63 and 51ea28c0a before it), so a caller that main itself changed does not count as changed here. The
# callers are the files that import the shared waits and the specs that reach them through a helper (noi-goi.mjs: 25
# specs, 9 in tests/e2e and 16 in tests/e2e-db). None of them may change except settle.spec.ts, and every test of
# theirs must be in the Playwright report as passed, but for the skips of the base. tests/e2e-db needs this lane's DB
# first (make db-up DB_LANE=a DB_PORT=5583). Run from the repository root, on a mini slot.
set -uo pipefail
RANG="$(cd "$(dirname "$0")" && pwd)"
cd "$RANG/../../.."
export NO_COLOR=1 ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}"
BASE=8fbb9dbbb
OUT=.acceptance-runs/cho-ngan-mo-xong-that/tron-bo
mkdir -p "$OUT"

lists=$(node "$RANG/noi-goi.mjs" "$BASE") || { echo "khong doc duoc noi goi o goc" >&2; exit 1; }
files=$(printf '%s\n' "$lists" | sed -n 's/^tep //p')
callers=$(printf '%s\n' "$lists" | sed -n 's/^bai //p')
echo "noi goi o goc: $(printf '%s\n' "$files" | wc -l | tr -d ' ') tep, $(printf '%s\n' "$callers" | wc -l | tr -d ' ') tep bai"
printf '%s\n' "$callers"

bad=0
for f in $(git diff --name-only "$BASE"..HEAD -- $files); do
  [ "$f" = tests/e2e/settle.spec.ts ] && continue
  echo "tep goi ham doi: $f" >&2
  bad=1
done

# The configs' own guards stay on (gac-hydration.ts turns a run red on a server/page mismatch): naming a reporter on the
# command line replaces the configured list, so each run names its own configuration's guards again beside the JSON one.
HYDRATION=./tests/e2e/gac-hydration.ts
PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e2e.json" npx playwright test --reporter="json,line,$HYDRATION,./tests/e2e/gac-bien-dich.ts"; e1=$?
PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e2e-db.json" npx playwright test -c playwright.db.config.ts \
  $(printf '%s\n' "$callers" | grep '^tests/e2e-db/') --reporter="json,line,$HYDRATION"; e2=$?
echo "tests/e2e tron: ma thoat $e1 · tests/e2e-db (noi goi): ma thoat $e2"

node "$RANG/doi-chieu.mjs" "$OUT/e2e.json" "$OUT/e2e-db.json" $callers || bad=1
[ "$e1" -eq 0 ] && [ "$e2" -eq 0 ] && [ "$bad" -eq 0 ]
