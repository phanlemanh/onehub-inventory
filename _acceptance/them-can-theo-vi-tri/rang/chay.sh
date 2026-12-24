#!/usr/bin/env bash
# Commands of the record them-can-theo-vi-tri (row DT-6), one per eval, run from the repository root.
# Usage: bash _acceptance/them-can-theo-vi-tri/rang/chay.sh <E1..E11|E15..E19|anh|bai-cu-don-vi|bai-cu-trinh-duyet>
# No eval takes a picture, so a grading run never rewrites the images E12 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

RANG=_acceptance/them-can-theo-vi-tri/rang
DBT=tests/db/them-can-theo-vi-tri.db.test.ts
SPEC=tests/e2e-db/them-can-theo-vi-tri.spec.ts
# The older tests are compared with this fixed commit: main b9925ad9c, which holds rows ZL-1 (#399) and NT-I (#418) and which
# this branch is built on. It moves only in a commit that merges a newer base, since a merge-base would move onto the branch once it merges.
BASE=b9925ad9c22d3bd714b1c737163cf1a8d45a0cfd
OUT=.acceptance-runs/them-can-theo-vi-tri

# DATABASE_URL is blank: a developer's .env.local never reaches a measure. Lane I has its own Postgres on 5591.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-i}" DB_PORT="${DB_PORT:-5591}" "$@"; }
# One database eval at a time: the grading round starts them side by side, and two runs of one test file drop each
# other's scratch database. The kernel holds the lock on descriptor 9 while this script or a child of it lives.
one_at_a_time() {
  mkdir -p "$OUT"
  exec 9>"$OUT/csdl.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
need() { for f in "$@"; do [ -f "$f" ] || { echo "missing test file $f" >&2; exit 1; }; done; }
vt() { lane npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# The unit configuration leaves tests/db out: those files run under their own.
vdb() { vt --config vitest.db.config.ts "$@"; }
# group <describe> <runner> <file>: the group must have run; a name that matches nothing passes in silence otherwise.
group() {
  local want=$1 run=$2 file=$3 out
  need "$file"
  out=$("$run" "$file" -t "$want" 2>&1) || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "✓.*$want" || { echo "group «$want» did not run" >&2; exit 1; }
}
# browser <how many must pass> <title> <project>...: fewer passes than widths asked is red.
browser() {
  local want=$1 title=$2 out
  shift 2
  need "$SPEC"
  out=$(lane npx playwright test -c playwright.db.config.ts "$SPEC" -g "$title" "${@/#/--project=}" --reporter=list 2>&1) ||
    { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "^ *$want passed" || { echo "measured fewer than $want widths" >&2; exit 1; }
}
# old <unit|db|e2e>: the older tests of bai-cu.txt under one runner, then their count against the one written there.
old() {
  local kind=$1 report="$OUT/bai-cu-$1.json" files
  # A run that dies before its report must not be counted on the report of the run before.
  : >"$report"
  files=$(python3 "$RANG/bai-cu.py" tep "$kind")
  # shellcheck disable=SC2086 # one path a word: no test file of this repository has a space in its name
  case "$kind" in
    unit) lane npx vitest run $files --coverage.enabled=false --reporter=json --outputFile="$report" ;;
    db) lane npx vitest run --config vitest.db.config.ts $files --coverage.enabled=false --reporter=json --outputFile="$report" ;;
    e2e) lane env PLAYWRIGHT_JSON_OUTPUT_NAME="$report" npx playwright test -c playwright.db.config.ts $files \
      --project=360 --project=1440 --reporter=json ;;
  esac
  python3 "$RANG/bai-cu.py" dem "$kind" "$report"
}

case "${1:-}" in E4 | E8) ;; *) one_at_a_time ;; esac

case "${1:-}" in
  E1) group "AC-1 · search by words" vdb "$DBT" ;;
  E2) browser 2 "AC-1 · find a unit by its project and tower" 360 1440 ;;
  E3) group "AC-2 · a full code answers as before" vdb "$DBT" ;;
  E4) group "AC-2 · AC-3 · the place line" vt tests/them-can-theo-vi-tri.test.tsx ;;
  E5) browser 2 "AC-4 · point at the place step by step" 360 1440 ;;
  E6)
    group "AC-5 · the units at a place" vdb "$DBT"
    group "AC-5 · a unit made from its place" vdb "$DBT"
    ;;
  E7) browser 2 "AC-6 · AC-7 · locked place and who keeps it" 360 1440 ;;
  E8) group "AC-8 · the word is Căn" vt tests/them-can-theo-vi-tri-man.test.tsx ;;
  E9) group "AC-9 · who may search, and what never comes" vdb "$DBT" ;;
  E10)
    python3 "$RANG/bai-cu.py" doi "$BASE"
    # Every red sentence the record pins has a break of the product that says it (rule L3 of decision 0056).
    python3 "$RANG/pha-do.py" --xet
    old unit
    old db
    old e2e
    ;;
  # The older unit tests alone: what the break E10-bot-bai runs.
  bai-cu-don-vi) old unit ;;
  # The older browser tests alone, to see them before a grading round.
  bai-cu-trinh-duyet) old e2e ;;
  E11) browser 4 "AC-10 · keyboard, axe and widths" 360 414 1024 1440 ;;
  E15) group "AC-4 · the steps of a place" vdb "$DBT" ;;
  E16) group "AC-7 · an open unit is refused" vdb "$DBT" ;;
  E17) browser 2 "AC-2 · codes on the real door" 360 1440 ;;
  E18) browser 2 "AC-5 · make a unit from its place" 360 1440 ;;
  E19) browser 1 "AC-9 · who has the way in" 1440 ;;
  anh)
    export THEO_VI_TRI_ANH=1
    browser 2 "anh: the ten states" 360 1440
    python3 "$RANG/bai-cu.py" anh _acceptance/them-can-theo-vi-tri/evidence
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
