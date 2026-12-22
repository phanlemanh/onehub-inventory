#!/usr/bin/env bash
# Commands of the record nap-tep-boi-canh-va-bo-sung (row NT-D), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh <E1..E12|E16|E17|anh>
# Exit codes: 1 a measure is red, 2 unknown eval, 3 no case ran, 4 a test file is missing.
# E3 to E6, E8, E9, E11, E12, E16 and E17 need the lane first: make db-up DB_LANE=ntg DB_PORT=5640.
# E12 takes no picture; `anh` takes the five E13 reads, once, before grading. No command calls the real API.
set -euo pipefail
cd "$(dirname "$0")/../../.."

SLUG=nap-tep-boi-canh-va-bo-sung
RANG=_acceptance/$SLUG/rang
DBT=tests/db/nap-tep-boi-canh.db.test.ts
SPEC=tests/e2e-db/nap-tep-boi-canh.spec.ts
# The main this branch last merged, a fixed commit: a merge of a newer main moves it in the same commit.
BASE=6d751a4f5
# Blank on purpose: a developer's own environment never reaches a measure.
export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1 DB_LANE="${DB_LANE:-ntg}" DB_PORT="${DB_PORT:-5640}"

need() { for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; exit 4; }; done; }
# One database eval at a time: two runs of one test file drop each other's scratch database. The kernel holds the lock on
# descriptor 9 while this script or a child of it lives.
one_at_a_time() {
  mkdir -p ".acceptance-runs/$SLUG"
  exec 9>".acceptance-runs/$SLUG/csdl.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
# group <config> <describe> <file>: the group must have run; a name that matches nothing passes in silence otherwise.
group() {
  local config=$1 want=$2 file=$3 out rc=0
  need "$file"
  out=$(npx vitest run -c "$config" "$file" -t "$want" --coverage.enabled=false --reporter=verbose 2>&1) || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || exit 1
  # grep reads all its input: with pipefail, grep -q stopping early would kill printf with SIGPIPE.
  printf '%s\n' "$out" | grep -E "✓.*$want" >/dev/null || { echo "no case ran: «$want»" >&2; exit 3; }
}
unit() { group vitest.config.ts "$@"; }
db() { group vitest.db.config.ts "$@"; }
# browser <how many must pass> <title> <project>...: fewer passes than widths asked is red.
browser() {
  local want=$1 title=$2 out rc=0
  shift 2
  need "$SPEC"
  out=$(npx playwright test -c playwright.db.config.ts "$SPEC" -g "$title" "${@/#/--project=}" --reporter=list 2>&1) || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || exit 1
  printf '%s\n' "$out" | grep -E "^ *$want passed" >/dev/null || { echo "no case ran at one of the widths asked" >&2; exit 3; }
}

# The whole of tests/db in two turns at once: the two files that start the isolation runner many times, on a lane of their
# own that is made for them and removed; every other file here. In one turn they took 80 minutes. The join of the record
# nhan-can-va-doi-nguoi-giu then wants every file vitest lists in exactly one turn, and no case red.
whole_db() {
  local out=.acceptance-runs/$SLUG/tests-db lane=${DB_LANE}cl port=$((DB_PORT + 30)) red=0 f skip=()
  local own=(tests/db/cach-ly.db.test.ts tests/db/cach-ly-hai-luot.db.test.ts)
  mkdir -p "$out"
  rm -f "$out"/*.json
  npx vitest list -c vitest.db.config.ts --filesOnly --json="$out/files.json" >/dev/null
  make db-down DB_LANE="$lane" DB_PORT="$port" >/dev/null 2>&1 || true # left by a run that was cut
  make db-up DB_LANE="$lane" DB_PORT="$port" >/dev/null
  for f in "${own[@]}"; do skip+=(--exclude "$f"); done
  DB_LANE=$lane DB_PORT=$port npx vitest run -c vitest.db.config.ts "${own[@]}" \
    --reporter=default --reporter=json --outputFile.json="$out/turn-2.json" >"$out/turn-2.log" 2>&1 &
  npx vitest run -c vitest.db.config.ts "${skip[@]}" \
    --reporter=default --reporter=json --outputFile.json="$out/turn-1.json" || red=1
  wait $! || red=1
  tail -n 40 "$out/turn-2.log"
  make db-down DB_LANE="$lane" DB_PORT="$port" >/dev/null
  node _acceptance/nhan-can-va-doi-nguoi-giu/rang/gop-db.mjs "$out/files.json" "$out/turn-1.json" "$out/turn-2.json" || red=1
  return "$red"
}

case "${1:-}" in E3 | E4 | E5 | E6 | E8 | E9 | E11 | E12 | E16 | E17 | anh) one_at_a_time ;; esac

case "${1:-}" in
  E1) unit "file context guess" tests/nap-tep-boi-canh.test.ts ;;
  E2) unit "what is this file about" tests/nap-tep-boi-canh-man.test.tsx ;;
  E3) db "AC-2 · every row carries the context" "$DBT" ;;
  E4) db "AC-3 · the company's work areas" "$DBT" ;;
  E5)
    unit "group rows" tests/nap-tep-boi-canh-nhom.test.ts
    db "AC-4 · group rows, applied" "$DBT"
    ;;
  E6)
    db "AC-5 · several projects in one file" "$DBT"
    db "AC-5 · one open listing for one unit" "$DBT"
    ;;
  E7) unit "price unit of the file" tests/nap-tep-boi-canh-gia.test.ts ;;
  E8)
    unit "supplement rules" tests/nap-tep-boi-canh-bo-sung.test.ts
    unit "supplement rules" tests/nap-tep-boi-canh-man.test.tsx
    db "AC-8 · the company's own kind, applied" "$DBT"
    ;;
  E9)
    unit "where a value came from" tests/nap-tep-boi-canh-nguon.test.ts
    unit "where a value came from" tests/nap-tep-boi-canh-ho-so.test.tsx
    db "AC-7 · where a value came from" "$DBT"
    ;;
  E10)
    unit "no new model call" tests/nap-tep-boi-canh-bang.test.ts
    npx vitest run tests/nap-tep-ai --coverage.enabled=false
    ;;
  E11)
    # The named cases first: a break of a rule is said in words before the whole suites run into it.
    db "AC-10 · two companies" "$DBT"
    bash db/scripts/cach-ly.sh
    whole_db
    ;;
  E12) browser 3 "AC-2 · the browser" 360 1024 1440 ;;
  E16)
    need "$RANG/bai-cu.py" "$RANG/bai-cu.sh"
    python3 "$RANG/bai-cu.py" "$BASE"
    bash "$RANG/bai-cu.sh" "$BASE"
    ;;
  E17) db "AC-6 · the price that is written" "$DBT" ;;
  anh) BOI_CANH_ANH=1 browser 2 "pictures" 1024 1440 ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
