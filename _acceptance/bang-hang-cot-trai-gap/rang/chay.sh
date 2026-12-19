#!/usr/bin/env bash
# Commands of the record bang-hang-cot-trai-gap (row BH-1), one per eval, run from the repository root.
# Usage: bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh <E-id|anh>
# The database tests run on lane H's Postgres (DB_LANE=h, DB_PORT=5597). `anh` writes evidence/sau/ once, before
# grading; no eval writes into the record.
set -euo pipefail
cd "$(dirname "$0")/../../.."

SPEC=tests/e2e-db/bang-hang-cot-trai-gap.spec.ts
UNIT=tests/bang-hang-cot-trai-gap.test.ts
vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# DATABASE_URL is blank: a developer's .env.local never reaches a measure.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-h}" DB_PORT="${DB_PORT:-5597}" "$@"; }
pwdb() { lane npx playwright test -c playwright.db.config.ts --reporter=list "$@"; }
# One database eval at a time: two runs of one spec side by side would fight over the lane's server.
one_at_a_time() {
  mkdir -p .acceptance-runs/bang-hang-cot-trai-gap
  exec 9>.acceptance-runs/bang-hang-cot-trai-gap/csdl.lock
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
# A run that measured fewer cases than it names is red: a filter that matched nothing passes in silence otherwise.
counted() {
  local want=$1
  shift
  local out
  out=$("$@" 2>&1) || { printf '%s\n' "$out"; return 1; }
  printf '%s\n' "$out"
  local got
  got=$(printf '%s\n' "$out" | sed -n 's/^ *\([0-9]*\) passed.*/\1/p' | tail -1)
  [ "${got:-0}" = "$want" ] || { echo "measured ${got:-0} of $want cases" >&2; return 1; }
}

case "${1:-}" in E1 | E2 | E3 | E4 | E5 | E6 | E7 | E8 | E9 | anh) one_at_a_time ;; esac

case "${1:-}" in
  E1)
    vt "$UNIT" -t "E1"
    counted 1 pwdb "$SPEC" -g "AC-1 ·" --project=1440
    ;;
  E2) counted 2 pwdb "$SPEC" -g "AC-2 ·" --project=1024 --project=1440 ;;
  E3) counted 1 pwdb "$SPEC" -g "AC-3 ·" --project=1440 ;;
  E4)
    vt "$UNIT" -t "E4"
    counted 1 pwdb "$SPEC" -g "AC-4 ·" --project=1440
    ;;
  E5)
    vt "$UNIT" -t "E5"
    counted 1 pwdb "$SPEC" -g "AC-5 ·" --project=1440
    ;;
  E6)
    counted 2 pwdb "$SPEC" -g "AC-6 ·" --project=1024 --project=1440
    # The old fold, edge and owner's-fold cases of row IA-3, unchanged.
    npx playwright test tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts -g "AC-6|AC-7|AC-8" --reporter=list
    ;;
  E7) counted 2 pwdb "$SPEC" -g "AC-7 ·" --project=360 --project=414 ;;
  E8)
    bash _acceptance/bang-hang-cot-trai-gap/rang/bai-cu.sh
    pwdb tests/e2e-db/dia-ly.spec.ts tests/e2e-db/goc-nhin.spec.ts tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts \
      --project=360 --project=414 --project=1024 --project=1440
    npx playwright test tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts tests/e2e/app-shell.spec.ts --reporter=list
    vt src/modules/listings/ui/geo-tree.test.ts tests/cot-thu-hai-chi-noi-chon.test.tsx tests/dia-ly.test.tsx
    ;;
  E9)
    vt "$UNIT" -t "E9"
    counted 6 pwdb "$SPEC" -g "AC-9 ·" --project=360 --project=414 --project=1024 --project=1440
    ;;
  anh)
    BH1_ANH=1 pwdb "$SPEC" -g "AC-1 ·|AC-4 ·|AC-6 ·|AC-9 ·" --project=1440
    BH1_ANH=1 pwdb "$SPEC" -g "AC-7 ·" --project=360
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
