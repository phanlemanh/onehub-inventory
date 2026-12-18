#!/usr/bin/env bash
# Commands of the record bang-hang-ma-can-tron (row BH-2), one per eval, run from the repository root.
# Usage: bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh <E-id|anh>
# E5 and E6 take no pictures, so a grading run never rewrites the images E7 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# DATABASE_URL is blank: a developer's .env.local never reaches a measure. Lane Q has its own Postgres (rule 5) on 5617;
# 5597 is held by lane H.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-q}" DB_PORT="${DB_PORT:-5617}" "$@"; }
# One database eval at a time: the grading round starts them side by side, and two runs of one test file drop each
# other's scratch database. The kernel holds the lock on descriptor 9 while this script or a child of it lives.
one_at_a_time() {
  mkdir -p .acceptance-runs/bang-hang-ma-can-tron
  exec 9>.acceptance-runs/bang-hang-ma-can-tron/csdl.lock
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
vdb() { lane npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }
pwdb() { lane npx playwright test -c playwright.db.config.ts tests/e2e-db/bang-hang-ma-can-tron.spec.ts --reporter=list "$@"; }
only_added() { bash _acceptance/bang-hang-ma-can-tron/rang/bai-cu-chi-them.sh "$@"; }

case "${1:-}" in E1 | E2 | E5 | E6 | anh) one_at_a_time ;; esac

case "${1:-}" in
  E1) vdb tests/db/bang-hang-ma-can-tron.db.test.ts -t "ma tron|mot kieu" ;;
  E2)
    vdb tests/db/bang-hang-ma-can-tron.db.test.ts -t "cach ly"
    only_added tests/db/bang-hang-that.db.test.ts
    vdb tests/db/bang-hang-that.db.test.ts
    # SP-1 (round 2, finding t10): the reader is the file it is (it holds readInventory), and the pattern is shown to
    # catch a new connection before its silence counts.
    sp1_file=src/modules/listings/inventory-read.ts
    sp1_pat='new (pg\.)?(Pool|Client)\('
    grep -q 'export async function readInventory' "$sp1_file" || {
      echo "SP-1: $sp1_file is not the inventory reader" >&2
      exit 1
    }
    [ "$(printf 'new Pool(\nnew pg.Client(\n' | grep -cE "$sp1_pat")" = 2 ] || {
      echo "SP-1: the pattern catches no new connection" >&2
      exit 1
    }
    if grep -nE "$sp1_pat" "$sp1_file"; then
      echo "SP-1: a new connection in inventory-read.ts" >&2
      exit 1
    fi
    ;;
  E3)
    only_added tests/inventory.test.tsx tests/loi-vao-ho-so.test.tsx
    vt tests/bang-hang-ma-can-tron.test.ts tests/inventory.test.tsx tests/loi-vao-ho-so.test.tsx
    ;;
  E4) vt tests/bang-hang-ma-can-tron.test.ts -t "khong lap toa" ;;
  E5) pwdb --project=360 --project=1440 -g "ma tron" ;;
  E6) pwdb --project=1440 -g "every unit code shows whole" ;;
  E10)
    vdb tests/db/bang-hang-ma-can-tron.db.test.ts -t "nhieu ma"
    vt tests/bang-hang-ma-can-tron.test.ts -t "cach viet"
    ;;
  anh) MA_TRON_ANH=1 pwdb --project=360 --project=1440 -g "anh" ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
