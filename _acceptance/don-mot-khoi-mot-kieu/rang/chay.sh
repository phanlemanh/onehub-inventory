#!/usr/bin/env bash
# Commands of the record don-mot-khoi-mot-kieu (row NQ-C), one per eval, run from the repository root.
# Usage: bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh <choice|e2e-look|sent|pending|call|draft|dates|words|waiting|old|old-db>
# Every group that needs a database has its Postgres named in postgres_of; start each first, for example
# `make db-up DB_LANE=nqc DB_PORT=5603`. DB_LANE and DB_PORT given by the caller are one database for all.
# The browser tests of the sample company (tests/e2e) must not see a database: a .env.local in the checkout turns their
# pages into the sign-in page, so call and old empty DATABASE_URL for them.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts look, draft and dates side by side, and two runs of one test file drop each other's scratch database:
# so each of the three has a Postgres of its own. The other groups measure real time or single pixels and run one after another on
# the first. Two groups on one Postgres wait for each other: the kernel holds the lock on descriptor 9 while this script or a child
# of it lives. The groups without a database take no lock.
postgres_of() {
  case "$1" in
    e2e-look) echo "nqcb 5725" ;;
    draft) echo "nqcc 5726" ;;
    dates) echo "nqcd 5727" ;;
    pending | call | waiting | old | old-db) echo "nqc 5603" ;;
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")" || true
if [ -n "${lane:-}" ]; then
  export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
  mkdir -p .acceptance-runs/don-mot-khoi-mot-kieu
  exec 9>".acceptance-runs/don-mot-khoi-mot-kieu/csdl-$DB_PORT.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
fi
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
# base.txt; on another kind of machine than status-button-machine.json names, the case stops and says so.
web() {
  need tests/e2e-db/don-mot-kieu.spec.ts
  NQC_PICTURES=1 npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/don-mot-kieu.spec.ts --grep "$1"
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
  old) node _acceptance/don-mot-khoi-mot-kieu/rang/old-tests.mjs ;;
  old-db) npx playwright test -c playwright.db.config.ts ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
