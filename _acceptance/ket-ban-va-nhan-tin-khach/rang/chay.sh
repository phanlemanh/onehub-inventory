#!/usr/bin/env bash
# Grading commands of ket-ban-va-nhan-tin-khach (row ZL-8a), one case for each eval that is a script. Written with the plan:
# until the plan's tasks are done the files named here are missing and every case is red. Each case runs its database files
# and its browser file whole, never narrowed by a name, then its red side: pha.mjs breaks a copy of the tree and asks for
# the pinned message. `kiem` tells which files are still missing and which khach-* test no case runs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts the measures side by side, and two runs of one test file drop each other's scratch database: so there are
# four Postgres, and the measures of one of them wait for each other (`alone` below). A database given in the environment is one for
# all: then they all wait. As in hop-thu-giao-va-quyen (ZL-3).
postgres_of() {
  case "$1" in
    E3 | E8) echo "zl8ab 5752" ;;
    E2 | E5 | E7) echo "zl8ac 5753" ;;
    E1 | E6 | E9) echo "zl8ad 5754" ;; # E6 runs after every other one
    *) echo "zl8a 5751" ;; # E4, E12 and E15; E10, E11 and E16 use none
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")"
export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}" NO_COLOR=1
# Blank, not unset: a page opened in a tree with a .env file would read the address from there.
export DATABASE_URL="" MIGRATE_DATABASE_URL=""
unset MIGRATIONS_DIR
R=_acceptance/ket-ban-va-nhan-tin-khach/rang
M=src/modules/messaging

unit() {
  case "$1" in
    E1) echo "$M/inbox-http.test.ts $M/ui/inbox/inbox-screen.test.tsx $M/ui/inbox/buyer-inbox.test.tsx" ;;
    E2) echo "$M/ui/person/buyer.test.tsx $M/ui/inbox/buyer-inbox.test.tsx src/modules/contacts/ui/person-slots.test.tsx" ;;
    E3) echo "$M/buyer-greeting.test.ts $M/ui/person/buyer.test.tsx" ;;
    E5) echo "tests/zalo-khong-gui.test.ts $M/ui/inbox/write-box.test.tsx $M/ui/person/people.test.tsx" ;;
    E6) echo "$M/ask-store.test.ts $M/assign-http.test.ts $M/ui/inbox/in-charge.test.tsx $M/ui/inbox/buyer-inbox.test.tsx" ;;
    E7) echo "$M/ui/inbox/lost-buyer.test.tsx" ;;
    E8) echo "src/modules/identity/permissions.test.ts src/modules/identity/permission-table.test.ts" ;;
    E10) echo "tests/khach-bang-trang-thai.test.ts tests/khach-thanh-ben.test.ts src/app/(app)/zalo-people.test.ts $M/buyer-copy.test.ts $M/ui src/modules/contacts/ui" ;;
    E11) echo "tests/khach-thu-that.test.ts" ;;
    E15) echo "tests/goi-y-tra-loi-chu.test.ts tests/goi-y-tra-loi-khoi.test.tsx" ;;
    E16) echo "tests/khach-tran-do.test.ts tests/goi-y-tra-loi-mua-can-khac.test.ts" ;;
    E12) echo "$M/entry-side.test.ts $M/ask.test.ts tests/khach-hom-nay.test.ts tests/khach-bang.test.ts $M/ui/inbox/buyer-inbox.test.tsx" ;;
  esac
}
db() {
  local names=""
  case "$1" in
    E1) names="khach-doc khach-cua khach-cua-viec khach-so-doi khach-nhieu khach-tin-toi" ;;
    E2) names="khach-tim-moi khach-tim-lai khach-nhan khach-khoa giao-su-kien giao-chuyen-that ket-ban-api" ;;
    E3) names="khach-moi khach-tim-moi" ;;
    E4) names="khach-phu-trach khach-luot khach-tim-moi khach-go-so" ;;
    E5) names="khach-nhan khach-quyen" ;;
    E6) names="khach-tin-toi" ;;
    E7) names="khach-doi-tay khach-cua khach-nhan" ;;
    E8) names="khach-quyen khach-cua khach-cua-viec khach-hai-san khach-go-so khach-tim-moi khach-phu-trach bang-quyen bang-quyen-api giao-quyen-tim-moi giao-xac-nhan khach-the-goi" ;;
    E9) names="khach-du-lieu khach-xoa-dua khach-quyen xoa-du-lieu-khong-sot thu-that-khong-giu-so" ;;
    E15) names="khach-goi-y khach-goi-y-dau-chu" ;;
    E12) names="khach-phia khach-doc khach-cua khach-so-doi khach-hom-nay khach-gat-ra nhan-chu-nha-gat-ra" ;;
  esac
  for name in $names; do echo "tests/db/$name.db.test.ts"; done
}
web() {
  case "$1" in
    E1) echo tests/e2e-db/khach-hop-thu.spec.ts tests/e2e-db/khach-nhu-truoc.spec.ts ;;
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
# The kernel holds the lock on descriptor 9 while this script or a child of it lives. Only a measure on Postgres asks for it.
alone() {
  mkdir -p .acceptance-runs/ket-ban-va-nhan-tin-khach
  exec 9>".acceptance-runs/ket-ban-va-nhan-tin-khach/csdl-$DB_PORT.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
grade() {
  there "$1"
  local list
  list=$(db "$1")
  [ -z "$list" ] || alone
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
    # shellcheck disable=SC2086
    *) npx playwright test -c playwright.db.config.ts --project=1440 $list ;;
  esac
}
red() { node "$R/pha.mjs" "$1"; }
report() { node --conditions=react-server --import tsx "$R/doc-bao-cao.ts" "$@"; }

# One command after the other with «;», never «&&»: bash stops minding a failure inside a function that stands before «&&».
case "${1:-}" in
  E2) grade E2; node "$R/khoa-khach.mjs"; red E2 ;;
  E8) grade E8; bash db/scripts/cach-ly.sh; red E8 ;;
  E10) grade E10; python3 tools/proof_gate/check.py --root .; make ontology; red E10 ;;
  # The breaks of the trial's log are cases of its own test.
  E11) grade E11; node "$R/doc-thu-that.mjs" ;;
  # The paid measure is run by the owner, apart; this reads what it left, and calls nothing.
  E16) grade E16; report; report --pha sai-gia; report --pha bot-tin; report --pha doi-cau-lenh ;;
  # The thirty seconds of E6 are of a real clock: run it with nothing beside it.
  E1 | E3 | E4 | E5 | E6 | E7 | E9 | E12 | E15) grade "$1"; red "$1" ;;
  # The frames of E10U, for whoever looks at them. No database, so it waits for nobody.
  anh)
    STATE_PICTURES="$PWD/.acceptance-runs/ket-ban-va-nhan-tin-khach/e10u" npx playwright test tests/e2e/khach.spec.ts --project=360 --project=1440 -g "every state says its words"
    ;;
  kiem)
    bad=0 named=""
    for n in 1 2 3 4 5 6 7 8 9 10 11 12 15 16; do
      there "E$n" || bad=1
      named="$named $(files "E$n" | tr '\n' ' ')"
      # shellcheck disable=SC2046
      node "$R/canh.mjs" "E$n" $(files "E$n") || bad=1
    done
    node "$R/canh.mjs" E10U tests/e2e/khach.spec.ts || bad=1
    for file in canh.mjs pha.mjs sap.ts than.mjs khoa-khach.mjs doc-thu-that.mjs doc-bao-cao.ts; do
      [ -e "$R/$file" ] || { echo "$R/$file is missing" >&2; bad=1; }
    done
    node "$R/pha.mjs" vua || bad=1
    for file in tests/khach-*.test.ts tests/khach-*.test.tsx tests/db/khach-*.db.test.ts tests/e2e-db/khach-*.spec.ts tests/e2e/khach*.spec.ts; do
      [ -e "$file" ] || continue
      # The test of this very script is not run by it.
      [ "$file" != tests/khach-lenh-cham.test.ts ] || continue
      # The camera of the proof of screens: it writes pictures and measures nothing.
      [ "$file" != tests/e2e-db/khach-anh-man.spec.ts ] || continue
      case " $named " in *" $file "*) ;; *) echo "no case runs $file" >&2; bad=1 ;; esac
    done
    exit "$bad"
    ;;
  *) echo "usage: chay.sh E1..E12 | E15 | E16 | anh (E10U is a ui-check) | kiem" >&2; exit 2 ;;
esac
