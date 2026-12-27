#!/usr/bin/env bash
# Commands of the record don-mot-khoi-mot-kieu (row NQ-C), one per eval, run from the repository root.
# Usage: bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh <choice|e2e-look|sent|pending|call|draft|dates|words|waiting|old|old-db>, shots, and old-1, -2 and old-db-1, -2, -3 for one part
# Every group that needs a database has its Postgres named in postgres_of; start each first, for example
# `make db-up DB_LANE=nqc DB_PORT=5603`. DB_LANE and DB_PORT given by the caller are one database for all.
# The browser tests of the sample company (tests/e2e) must not see a database: a .env.local in the checkout turns their
# pages into the sign-in page, so call and old empty DATABASE_URL for them.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts look, draft, dates and old side by side, and two runs of one test file drop each other's scratch
# database: so look, draft, dates and each part of old have a Postgres of their own. The other groups measure real time or single
# pixels and run one after another on the first. The screens E12 is judged by (shots) have
# one too: they are opened while look, draft, dates and old run. Two groups on one Postgres wait for each other: the kernel holds the lock on descriptor 9 while this script or a child
# of it lives. The groups without a database take no lock.
postgres_of() {
  case "$1" in
    e2e-look | old-db-2) echo "nqcb 5725" ;;
    draft | old-db-3) echo "nqcc 5726" ;;
    dates) echo "nqcd 5727" ;;
    shots) echo "nqce 5728" ;;
    old-1) echo "nqcf 5730" ;;
    old-2) echo "nqch 5731" ;;
    pending | call | waiting | old-db-1) echo "nqc 5603" ;;
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")" || true
if [ -n "${lane:-}" ]; then
  export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
  mkdir -p .acceptance-runs/don-mot-khoi-mot-kieu
  exec 9>".acceptance-runs/don-mot-khoi-mot-kieu/csdl-$DB_PORT.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
fi
# At most three of the browser and database runs a round starts together are at work at once: with six, the machine is slow
# enough to turn a good test red. The five measures share two places, and shots keeps the third: its eval has no way to say that
# it may wait. A run takes one place after its Postgres and keeps it, on descriptor 8, until it and its children are gone; who
# holds a place never waits for anything more, so no two wait for each other. old-db runs alone and is not counted.
case "${1:-}" in
  e2e-look | draft | dates | old-[12])
    until [ -n "${place:-}" ]; do
      for n in 1 2; do
        exec 8>".acceptance-runs/don-mot-khoi-mot-kieu/place-$n.lock"
        if python3 -c 'import fcntl; fcntl.flock(8, fcntl.LOCK_EX | fcntl.LOCK_NB)' 2>/dev/null; then place=$n && break; fi
      done
      [ -n "${place:-}" ] || sleep 1
    done
    ;;
esac
T=tests/don-mot-kieu
# Every test file must be there: vitest leaves out a path that is not and still exits 0 while another one matches.
need() {
  local f
  for f in "$@"; do
    [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }
  done
}
vt() { need "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
vtdb() { need "$@"; npx vitest run --config vitest.db.config.ts "$@" --reporter=verbose; }
# The cases of one group in the browser: one server for the whole group. NQC_PICTURES compares with the pictures of
# base.txt taken on this kind of machine (rang/status-button/); without a set of its own the case is red and says so.
web() {
  need tests/e2e-db/don-mot-kieu.spec.ts
  NQC_PICTURES=1 npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/don-mot-kieu.spec.ts --grep "$1"
}
# old-db is the whole browser suite with a database, in three parts side by side: «<part> <screen size> <half of the files>»,
# each line one run of the suite. The pieces are the ones CI runs (db/scripts/ci-db.sh --lua-chon); they are put together by the
# minutes CI took on 26/12/2026, 78, 78 and 74, where --shard=1/3 to 3/3 would give 37, 122 and 46.
OLD_DB_PLAN="1 1440 1/2
1 414 1/2
2 1440 2/2
2 414 2/2
3 1024 1/2
3 1024 2/2
3 360 1/2
3 360 2/2"
# Part N: every run of its lines, one after another, also after a red one.
old_db_part() {
  local part size half arg status=0
  while read -r part size half; do
    [ "$part" = "$1" ] || continue
    local args=()
    while IFS= read -r arg; do args+=("$arg"); done < <(bash db/scripts/ci-db.sh --lua-chon "$size" "$half")
    # Three of them are the projects: with no file named, a run would take every file.
    [ "${#args[@]}" -gt 3 ] || { echo "no test file for $size $half" >&2; exit 3; }
    echo "old-db: part $part, $size, half $half"
    npx playwright test -c playwright.db.config.ts "${args[@]}" </dev/null || status=1
  done <<<"$OLD_DB_PLAN"
  return "$status"
}
# Parts 1 to <count> of <group> at once, each a run of this script with a Postgres and a lock of its own. Every part is waited
# for, also after a red one, and one red part makes the whole red.
in_parts() {
  local group="$1" count="$2" logs=".acceptance-runs/don-mot-khoi-mot-kieu/$1" part code pids=() red=()
  mkdir -p "$logs"
  for ((part = 1; part <= count; part++)); do
    bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh "$group-$part" >"$logs/part-$part.log" 2>&1 &
    pids+=($!)
  done
  for ((part = 1; part <= count; part++)); do
    code=0
    wait "${pids[part - 1]}" || code=$?
    [ "$code" -eq 0 ] || red+=("$part")
    echo "$group: part $part ended with $code; its log:"
    cat "$logs/part-$part.log"
  done
  [ "${#red[@]}" -eq 0 ] || { echo "$group: RED in part ${red[*]}" >&2; return 1; }
  echo "$group: all $count parts are green"
}
# First the lists of the parts are held against the list of the whole suite: a test in no part, or in two, stops here.
old_db() {
  node _acceptance/don-mot-khoi-mot-kieu/rang/old-db-parts.mjs <<<"$OLD_DB_PLAN"
  in_parts old-db 3
}
# First the comparison with the base, which also stops at a test file no part runs.
old() {
  node _acceptance/don-mot-khoi-mot-kieu/rang/old-tests.mjs --compare
  in_parts old 2
}
case "${1:-}" in
  choice) vt "$T/choice.test.tsx" "$T/choice-scan.test.ts" ;;
  e2e-look) web "look · " ;;
  sent) vt "$T/sent.test.tsx" tests/sent-page.test.tsx tests/sent.test.tsx ;;
  pending)
    vt "$T/pending.test.tsx" "$T/pending-address.test.ts" "$T/pictures.test.ts"
    web "pending · "
    ;;
  call)
    vt "$T/call.test.tsx" "$T/call-today.test.tsx" "$T/call-memory.test.tsx" "$T/call-press.test.tsx"
    vtdb tests/db/don-mot-kieu-goi.db.test.ts
    web "call · "
    need tests/e2e/nut-luu-dung-cho.spec.ts
    DATABASE_URL= npx playwright test tests/e2e/nut-luu-dung-cho.spec.ts
    ;;
  draft)
    vt "$T/draft.test.tsx" "$T/draft-words.test.ts"
    web "draft · "
    ;;
  dates)
    vt "$T/dates.test.tsx" tests/mot-khoi-mot-kieu
    vtdb tests/db/don-mot-kieu.db.test.ts
    ;;
  words) vt "$T/words.test.tsx" ;;
  waiting)
    vt "$T/waiting.test.tsx"
    web "waiting · "
    ;;
  shots)
    export NQC_SHOTS="${NQC_SHOTS:-$PWD/.acceptance-runs/don-mot-khoi-mot-kieu/anh-e12}"
    web "shots · "
    ;;
  old) old ;;
  old-[12]) node _acceptance/don-mot-khoi-mot-kieu/rang/old-tests.mjs --part "${1#old-}" ;;
  old-db) old_db ;;
  old-db-[123]) old_db_part "${1#old-db-}" ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
