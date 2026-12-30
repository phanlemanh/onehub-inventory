#!/usr/bin/env bash
# Grading commands of ket-ban-va-nhan-tin-khach (row ZL-8a), one case for each eval that is a script. Written with the plan:
# until the plan's tasks are done the files named here are missing and every case is red. Each case runs its database files
# and its browser file whole, never narrowed by a name, then its red side: pha.mjs breaks a copy of the tree and asks for
# the pinned message. `kiem` tells which files are still missing and which khach-* test no case runs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-zl8a}" DB_PORT="${DB_PORT:-5598}" NO_COLOR=1
R=_acceptance/ket-ban-va-nhan-tin-khach/rang
M=src/modules/messaging

unit() {
  case "$1" in
    E1) echo "$M/inbox-http.test.ts $M/ui/inbox/inbox-screen.test.tsx" ;;
    E3) echo "$M/buyer-greeting.test.ts" ;;
    E5) echo "tests/zalo-khong-gui.test.ts $M/ui/inbox/write-box.test.tsx" ;;
    E8) echo "src/modules/identity/permissions.test.ts src/modules/identity/permission-table.test.ts" ;;
    E10) echo "$M/buyer-copy.test.ts $M/ui src/modules/contacts/ui" ;;
    E11) echo "tests/khach-thu-that.test.ts" ;;
    E12) echo "$M/entry-side.test.ts tests/khach-bang.test.ts" ;;
  esac
}
db() {
  local names=""
  case "$1" in
    E1) names="khach-doc" ;;
    E2) names="khach-tim-moi khach-nhan" ;;
    E3) names="khach-tim-moi" ;;
    E4) names="khach-phu-trach khach-luot" ;;
    E5) names="khach-nhan" ;;
    E6) names="khach-tin-toi" ;;
    E7) names="khach-doi-tay khach-nhan" ;;
    E8) names="khach-quyen bang-quyen bang-quyen-api" ;;
    E9) names="khach-du-lieu khach-quyen xoa-du-lieu-khong-sot" ;;
    E12) names="khach-phia khach-doc" ;;
  esac
  for name in $names; do echo "tests/db/$name.db.test.ts"; done
}
web() {
  case "$1" in
    E1) echo tests/e2e-db/khach-hop-thu.spec.ts ;;
    E2) echo tests/e2e-db/khach-tim.spec.ts ;;
    E3) echo tests/e2e-db/khach-moi.spec.ts ;;
    E5) echo tests/e2e-db/khach-nhan.spec.ts ;;
    E6) echo tests/e2e-db/khach-tin-toi.spec.ts ;;
    E7) echo tests/e2e-db/khach-doi-tay.spec.ts ;;
    E8) echo tests/e2e-db/khach-quyen.spec.ts ;;
    E9) echo tests/e2e-db/khach-du-lieu.spec.ts ;;
    E10) echo tests/e2e/khach.spec.ts ;;
    E12) echo tests/e2e-db/khach-phia.spec.ts ;;
  esac
}
files() { unit "$1"; db "$1"; web "$1"; }

# Every file of the case has to be there: a runner given a missing file beside a good one runs the good one and stays green.
there() {
  local file missing=0
  for file in $(files "$1"); do
    [ -e "$file" ] || { echo "$1: $file is missing" >&2; missing=1; }
  done
  return "$missing"
}
grade() {
  there "$1"
  local list
  list=$(unit "$1")
  # shellcheck disable=SC2086
  [ -z "$list" ] || npx vitest run --coverage.enabled=false $list
  list=$(db "$1")
  # shellcheck disable=SC2086
  [ -z "$list" ] || npx vitest run -c vitest.db.config.ts $list
  list=$(web "$1")
  case "$list" in
    "") ;;
    tests/e2e/*) npx playwright test "$list" ;;
    *) npx playwright test -c playwright.db.config.ts --project=1440 "$list" ;;
  esac
}
red() { node "$R/pha.mjs" "$1"; }

# One command after the other with «;», never «&&»: bash stops minding a failure inside a function that stands before «&&».
case "${1:-}" in
  E2) grade E2; node "$R/khoa-khach.mjs"; red E2 ;;
  E8) grade E8; bash db/scripts/cach-ly.sh; red E8 ;;
  E10) grade E10; python3 tools/proof_gate/check.py --root .; make ontology; red E10 ;;
  # The breaks of the trial's log are cases of its own test.
  E11) grade E11; node "$R/doc-thu-that.mjs" ;;
  E1 | E3 | E4 | E5 | E6 | E7 | E9 | E12) grade "$1"; red "$1" ;;
  kiem)
    bad=0 named=""
    for n in 1 2 3 4 5 6 7 8 9 10 11 12; do
      there "E$n" || bad=1
      named="$named $(files "E$n" | tr '\n' ' ')"
    done
    for file in pha.mjs khoa-khach.mjs doc-thu-that.mjs; do
      [ -e "$R/$file" ] || { echo "$R/$file is missing" >&2; bad=1; }
    done
    for file in tests/db/khach-*.db.test.ts tests/e2e-db/khach-*.spec.ts tests/e2e/khach*.spec.ts; do
      [ -e "$file" ] || continue
      case " $named " in *" $file "*) ;; *) echo "no case runs $file" >&2; bad=1 ;; esac
    done
    exit "$bad"
    ;;
  *) echo "usage: chay.sh E1..E12 | kiem (E10U is a ui-check)" >&2; exit 2 ;;
esac
