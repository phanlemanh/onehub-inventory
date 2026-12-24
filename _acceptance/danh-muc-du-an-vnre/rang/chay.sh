#!/usr/bin/env bash
# Commands of the record danh-muc-du-an-vnre (row DT-11), one per eval, run from the repository root.
# Usage: bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh <E1..E15|E17|E20..E22|anh>
# Written at the scope gate, before the tests: every eval is red with «missing test file» until its test exists.
set -euo pipefail
cd "$(dirname "$0")/../../.."

SLUG=danh-muc-du-an-vnre
UT=tests/$SLUG.test.ts
OT=tests/$SLUG-o.test.tsx
DBT=tests/db/$SLUG.db.test.ts
E2E=tests/e2e-db/$SLUG.spec.ts
CU=_acceptance/$SLUG/rang/bai-cu.mjs

# DATABASE_URL and VNRE_API_KEY are blank: a developer's .env.local never reaches a measure.
lane() { DATABASE_URL= VNRE_API_KEY= DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" "$@"; }
# One database eval at a time: two runs of one test file drop each other's scratch database.
one_at_a_time() {
  mkdir -p .acceptance-runs/$SLUG
  exec 9>.acceptance-runs/$SLUG/csdl.lock
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
need() { for f in "$@"; do [ -f "$f" ] || { echo "missing test file $f" >&2; exit 1; }; done; }
vt() { NO_COLOR=1 lane npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
vdb() { vt --config vitest.db.config.ts "$@"; }
# group <describe> <runner> <file>: the group must have run; a name that matches nothing passes in silence otherwise.
group() {
  local want=$1 run=$2 file=$3 out
  need "$file"
  out=$("$run" "$file" -t "$want" 2>&1) || { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qF -- "$want" || { echo "group «$want» did not run" >&2; exit 1; }
  printf '%s\n' "$out" | grep -qE "Tests +[1-9][0-9]* passed" || { echo "no test of «$want» passed" >&2; exit 1; }
}
# browser <how many must pass> <title> <project>...: fewer passes than widths asked is red.
browser() {
  local want=$1 title=$2 out
  shift 2
  need "$E2E"
  out=$(lane npx playwright test -c playwright.db.config.ts "$E2E" -g "$title" "${@/#/--project=}" --reporter=list 2>&1) ||
    { printf '%s\n' "$out"; exit 1; }
  printf '%s\n' "$out"
  printf '%s\n' "$out" | grep -qE "^ *$want passed" || { echo "measured fewer than $want widths" >&2; exit 1; }
}

case "${1:-}" in E1 | E4 | E6) ;; *) one_at_a_time ;; esac

case "${1:-}" in
  E1) group "vnre reader" vt "$UT" ;;
  E2) group "AC-1 · load twice" vdb "$DBT" ;;
  E3) group "AC-2 · a failed load changes nothing" vdb "$DBT" ;;
  E4) group "deploy step vnre" vt tools/deploy/deploy.test.ts ;;
  E5) group "AC-3 · a project leaves the list" vdb "$DBT" ;;
  E6)
    group "tell two projects apart" vt "$UT"
    group "tell two projects apart" vt "$OT"
    ;;
  E7)
    browser 2 "AC-4 · pick a VNRE project" 360 1440
    browser 8 "AC-4 · the words that tell two projects apart are whole" 360 414 1024 1440
    ;;
  E8) group "AC-5 · link once" vdb "$DBT" ;;
  E9) browser 2 "AC-5 AC-7 · link and take back" 360 1440 ;;
  E10) group "AC-6 · the company's own name" vdb "$DBT" ;;
  E11) group "AC-7 · take a link back" vdb "$DBT" ;;
  E12)
    group "AC-8 · roles and two companies" vdb "$DBT"
    lane bash db/scripts/cach-ly.sh
    ;;
  E13)
    group "AC-8 · the customer never sees it" vdb "$DBT"
    group "AC-8 · the customer never sees it" vt "$UT"
    ;;
  E14)
    need "$CU"
    lane node "$CU"
    group "AC-9 · the answer of Settings" vdb "$DBT"
    ;;
  E15) group "AC-9 · a thousand projects" vdb "$DBT" ;;
  E17) browser 4 "AC-9 · keyboard, axe and widths" 360 414 1024 1440 ;;
  E20) group "AC-4 · the project picked is the project kept" vdb "$DBT" ;;
  E21) group "AC-10 · the remembered work area" vdb "$DBT" ;;
  E22) group "AC-10 · an import under way" vdb "$DBT" ;;
  anh)
    export VNRE_ANH=1
    browser 2 "anh · the pictures" 360 1440
    browser 4 "anh · beside the reference screen" 360 414 1024 1440
    ;;
  *)
    echo "usage: chay.sh <E1..E15|E17|E20..E22|anh>" >&2
    exit 2
    ;;
esac
