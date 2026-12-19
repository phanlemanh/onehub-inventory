#!/usr/bin/env bash
# Commands of the record cot-trai-mot-kieu (row BH-3), one per eval, run from the repository root.
# Usage: bash _acceptance/cot-trai-mot-kieu/rang/chay.sh <E-id|anh>
# The database tests run on lane V's Postgres (DB_LANE=v, DB_PORT=5593). `anh` writes evidence/sau/ once, before
# grading; no eval writes into the record.
set -euo pipefail
cd "$(dirname "$0")/../../.."

SPEC=tests/e2e-db/cot-trai-mot-kieu.spec.ts
UNIT=tests/cot-trai-mot-kieu.test.tsx
vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# DATABASE_URL is blank: a developer's .env.local never reaches a measure.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}" "$@"; }
pwdb() { lane npx playwright test -c playwright.db.config.ts --reporter=list "$@"; }
# One database eval at a time: two runs of one spec side by side would fight over the lane's server.
one_at_a_time() {
  mkdir -p .acceptance-runs/cot-trai-mot-kieu
  exec 9>.acceptance-runs/cot-trai-mot-kieu/csdl.lock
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
# The fixed point every «unchanged against main» measure compares with: the main this branch last merged (#375), which is
# the merge-base the signed evals name. It is written here, not worked out at run time: a merge-base would move onto this
# branch once it merges, and the measures would pass empty. A merge of a newer main moves it in the same commit.
# The row started on 9b0ef1a9 (BH-1 merged, #350), where tests/cot-trai-mot-kieu-vai.json was pinned; #353 then changed
# tests/e2e-db/dia-ly.spec.ts, and a base left there counted main's change as this branch's. BH3_BASE moves it on purpose.
BASE="${BH3_BASE:-bc32c803dd68b7bb87061091ab70bc6a75232682}"
export BH3_BASE="$BASE"
git cat-file -e "$BASE^{commit}" 2>/dev/null || { echo "chay: base $BASE is not in this clone" >&2; exit 2; }
base() { echo "$BASE"; }

case "${1:-}" in E1 | E2 | E3 | E5 | E6 | anh) one_at_a_time ;; esac

case "${1:-}" in
  E1)
    vt "$UNIT" -t "E1"
    if ! git diff --quiet "$(base)" -- ontology/labels.yaml; then
      echo "ontology/labels.yaml changed: a label's words are not the row's to change" >&2
      exit 1
    fi
    counted 2 pwdb "$SPEC" -g "AC-1 ·|the checks fail" --project=1440
    ;;
  E2)
    vt "$UNIT" -t "E2"
    counted 3 pwdb "$SPEC" -g "AC-2 ·|the checks fail" --project=1024 --project=1440
    ;;
  E3)
    vt "$UNIT" -t "E3"
    counted 4 pwdb "$SPEC" -g "AC-3 ·|the checks fail" --project=1440
    ;;
  E4)
    vt "$UNIT" -t "E4"
    vt tests/app-shell.test.tsx tests/vai-man-so-man.test.ts
    ;;
  E5)
    counted 25 pwdb "$SPEC" -g "AC-5 ·|the checks fail" --project=360 --project=414 --project=1024 --project=1440
    ;;
  E6)
    vt "$UNIT" -t "E6"
    bash _acceptance/cot-trai-mot-kieu/rang/bai-cu.sh
    vt tests/cot-thu-hai-chi-noi-chon.test.tsx tests/dia-ly.test.tsx tests/bang-hang-cot-trai-gap.test.ts
    npx playwright test tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts tests/e2e/app-shell.spec.ts --reporter=list
    pwdb tests/e2e-db/khuon-tao-moi.spec.ts tests/e2e-db/mot-cho-cai-dat.spec.ts \
      tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts tests/e2e-db/dia-ly.spec.ts \
      --project=360 --project=414 --project=1024 --project=1440
    ;;
  E7)
    vt tests/cot-trai-mot-kieu-luat.test.ts
    # The no-restyle rule stays as main has it, and no change of this branch turns it off.
    if git diff "$(base)" -- eslint.config.js | grep -q 'no-restyle'; then
      echo "eslint.config.js: the shadcn/no-restyle block changed" >&2
      exit 1
    fi
    added=$(git diff "$(base)" -- src | grep -E '^\+.*eslint-disable.*shadcn/no-restyle' || true)
    if [ -n "$added" ]; then
      echo "no-restyle disabled at: $added" >&2
      exit 1
    fi
    make lint
    ;;
  anh)
    BH3_ANH=1 pwdb "$SPEC" -g "AC-5 ·" --project=360 --project=1440
    ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
