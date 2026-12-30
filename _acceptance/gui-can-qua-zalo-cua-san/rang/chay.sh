#!/usr/bin/env bash
# Grading commands of gui-can-qua-zalo-cua-san (row ZL-8), one case for each eval that is a script. Written before the row's last
# tasks: until they are done the files named here are missing and their case is red. Each case runs its files whole, never narrowed
# by a name, then its red side: pha.mjs breaks a copy of the tree and asks for the pinned message. `tep E<n>` prints the files of a
# case; `kiem` tells what is missing, which gui-can-zalo-* test no case runs, and which break is cut into a body that is no longer run.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts the measures side by side, and two runs of one test file drop each other's scratch database: so there are
# three Postgres, and the measures of one of them wait for each other (`alone` below). A database given in the environment is one for
# all: then they all wait. As in hop-thu-giao-va-quyen (ZL-3).
postgres_of() {
  case "$1" in
    E3 | E6) echo "zl8b 5761" ;;
    E1 | E2 | E4 | E7) echo "zl8c 5762" ;;
    *) echo "zl8 5603" ;; # E5 and E8; E9 and E10 use none
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")"
export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}" NO_COLOR=1
# Blank, not unset: a page opened in a tree with a .env file would read the address from there.
export DATABASE_URL="" MIGRATE_DATABASE_URL=""
unset MIGRATIONS_DIR
R=_acceptance/gui-can-qua-zalo-cua-san/rang
G=gui-can-zalo

unit() {
  case "$1" in
    E1) echo "tests/$G-chu.test.ts tests/do-dau-ra-trang-khach.test.ts tests/them-can-canh-trang-khach.test.ts" ;;
    E2) echo "tests/$G-chu.test.ts tests/$G-gui.test.ts tests/$G-loi-gui.test.tsx tests/$G-ma-bam.test.ts src/modules/messaging/ui/inbox/inbox-screen.test.tsx" ;;
    E3) echo "tests/$G-gui.test.ts tests/$G-loi-gui.test.tsx tests/$G-ngan.test.tsx tests/$G-soan-lai.test.tsx src/modules/messaging/ui/inbox/entry.test.tsx src/modules/messaging/ui/inbox/inbox-screen.test.tsx src/modules/messaging/ui/inbox/use-inbox.test.tsx src/modules/messaging/ui/inbox/write-box.test.tsx" ;;
    E4) echo "tests/$G-chon-khach.test.tsx tests/$G-loi-gui.test.tsx" ;;
    E5) echo "tests/$G-luu-khach.test.tsx tests/$G-con-tro.test.tsx" ;;
    # Row 16a's own files run again, unchanged: a brokerage without Zalo has the drawer of before.
    E6) echo "tests/$G-gia-doi.test.tsx tests/$G-gui.test.ts tests/$G-loi-gui.test.tsx tests/$G-ma-bam.test.ts tests/$G-ngan.test.tsx tests/$G-quet.test.tsx tests/chep-cho-khach-anh.test.ts tests/chep-cho-khach-cua-chep.test.ts tests/chep-cho-khach-luat-an.test.ts tests/chep-cho-khach-ngan.test.tsx tests/chep-cho-khach-nut-dien-thoai.test.ts" ;;
    E7) echo "tests/$G-da-gui.test.tsx tests/$G-soan-lai.test.tsx tests/chep-cho-khach-trinh-don.test.ts" ;;
    E8) echo "tests/$G-ngan.test.tsx tests/$G-xoa-can.test.ts src/modules/listings/remove.test.ts src/modules/identity/permissions.test.ts" ;;
    E9) echo "tests/$G-bang.test.ts" ;;
    E10) echo "tests/$G-thu-that.test.ts" ;;
  esac
}
db() {
  local names=""
  case "$1" in
    E1) names="$G-cua $G-dau-rieng" ;;
    E2) names="$G-cua $G-luu" ;;
    E3) names="$G-so-can $G-cua $G-gui-lai" ;;
    E4) names="$G-cua" ;;
    E5) names="$G-luu-khach" ;;
    E6) names="$G-cua $G-luu" ;;
    E7) names="$G-da-gui" ;;
    E8) names="$G-cua $G-luu $G-so-can $G-xoa-can $G-da-gui $G-hai-san bang-quyen bang-quyen-api giao-quyen-tim-moi nhan-chu-nha-gat-ra" ;;
  esac
  for name in $names; do echo "tests/db/$name.db.test.ts"; done
}
web() {
  case "$1" in
    E1) echo "tests/e2e-db/$G-ba-chuoi.spec.ts tests/e2e-db/$G-dau-rieng.spec.ts" ;;
    E2) echo "tests/e2e-db/$G-ba-chuoi.spec.ts" ;;
    E3) echo "tests/e2e-db/$G-can-doi.spec.ts" ;;
    E4) echo "tests/e2e-db/$G-chon-khach.spec.ts" ;;
    E5) echo "tests/e2e-db/$G-luu-khach.spec.ts" ;;
    E6) echo "tests/e2e-db/$G-mot-lan.spec.ts" ;;
    E7) echo "tests/e2e-db/$G-da-gui.spec.ts" ;;
    E8) echo "tests/e2e-db/$G-quyen.spec.ts" ;;
    E9) echo "tests/e2e/$G-bon-kho.spec.ts" ;;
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
  mkdir -p .acceptance-runs/gui-can-qua-zalo-cua-san
  exec 9>".acceptance-runs/gui-can-qua-zalo-cua-san/csdl-$DB_PORT.lock"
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
  # E1 also reads what the product writes to its log, which only the configuration of this record keeps.
  # shellcheck disable=SC2086
  case "$1 $list" in
    "$1 ") ;;
    "$1 tests/e2e/"*) npx playwright test $list ;;
    E1*) npx playwright test -c "$R/playwright.config.ts" --project=1440 $list ;;
    *) npx playwright test -c playwright.db.config.ts --project=1440 $list ;;
  esac
}
red() { node "$R/pha.mjs" "$1"; }

# One command after the other with «;», never «&&»: bash stops minding a failure inside a function that stands before «&&».
case "${1:-}" in
  E8) grade E8; bash db/scripts/cach-ly.sh; red E8 ;;
  E9) grade E9; python3 tools/proof_gate/check.py --root .; make ontology; red E9 ;;
  # The breaks of the trial's log are cases of its own test.
  E10) grade E10; node "$R/doc-thu-that.mjs" ;;
  E1 | E2 | E3 | E4 | E5 | E6 | E7) grade "$1"; red "$1" ;;
  # The frames of E9U, for whoever looks at them. No database, so it waits for nobody.
  anh)
    STATE_PICTURES="$PWD/.acceptance-runs/gui-can-qua-zalo-cua-san/e9u" npx playwright test "tests/e2e/$G-bon-kho.spec.ts" --project=360 --project=1440 -g "every state says its words"
    ;;
  tep) files "$2" | tr ' ' '\n' ;;
  kiem)
    bad=0 named=""
    for n in 1 2 3 4 5 6 7 8 9 10; do
      there "E$n" || { bad=1; continue; }
      # shellcheck disable=SC2046
      node "$R/canh.mjs" "E$n" $(files "E$n") || bad=1
    done
    for n in 1 2 3 4 5 6 7 8 9 10; do named="$named $(files "E$n" | tr '\n' ' ')"; done
    for file in playwright.config.ts canh.mjs pha.mjs sap.ts than.mjs doc-thu-that.mjs thu-that.mjs; do
      [ -e "$R/$file" ] || { echo "$R/$file is missing" >&2; bad=1; }
    done
    node "$R/pha.mjs" vua || bad=1
    for file in tests/$G-*.test.ts tests/$G-*.test.tsx tests/db/$G-*.db.test.ts tests/e2e-db/$G-*.spec.ts tests/e2e/$G-*.spec.ts; do
      [ -e "$file" ] || continue
      [ "$file" != "tests/$G-lenh-cham.test.ts" ] || continue
      case " $named " in *" $file "*) ;; *) echo "no case runs $file" >&2; bad=1 ;; esac
    done
    exit "$bad"
    ;;
  *) echo "usage: chay.sh E1..E10 | anh (E9U is a ui-check) | tep E<n> | kiem" >&2; exit 2 ;;
esac
