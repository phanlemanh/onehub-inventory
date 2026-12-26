#!/usr/bin/env bash
# Grading commands of so-co-zalo-va-ket-ban (row ZL-4), one case for each eval that is a script. Each case runs its test
# files whole (never by the name of a case), then its red side: pha.mjs breaks the product in a copy of the tree and asks
# for the pinned message. `danh-sach` says whether every test of the row is in a list below and
# every screen an eval promises is opened; every case checks it first.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts the measures side by side, and two runs of one database test file drop each other's scratch
# database: so there are three Postgres, and the measures of one of them wait for each other. The kernel holds the lock on
# descriptor 9 while this script or a child of it lives. A Postgres given in the environment is one for all: they all wait.
postgres_of() {
  case "$1" in
    E5 | E3 | E8) echo "zl4b 5600" ;;
    E10 | E12 | E11 | E9 | anh | dien-lai) echo "zl4c 5601" ;;
    *) echo "zl4 5599" ;; # E4, E7, E1, E2, and E6, which runs alone after the others
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")"
export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
case "${1:-}" in
  # The frames run no file of tests/db and make a database of their own: whoever looks at them waits for nobody.
  anh | danh-sach) ;;
  *)
    mkdir -p .acceptance-runs/so-co-zalo-va-ket-ban
    exec 9>".acceptance-runs/so-co-zalo-va-ket-ban/csdl-$DB_PORT.lock"
    python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
    ;;
esac
R=_acceptance/so-co-zalo-va-ket-ban/rang
M=src/modules/messaging
C=src/modules/contacts/ui

# What each eval runs: <unit files> | <database files> | <browser files with the service>
tep() {
  case "$1" in
    E1) echo "$C/owner-part.test.tsx $C/person-slots.test.tsx $M/people-http.test.ts $M/ui/person/use-people.test.tsx $M/ui/person/people.test.tsx||tim lan-luot" ;;
    E2) echo "services/zalo/test/zalo-adapter.test.ts services/zalo/test/task-table.test.ts services/zalo/test/service-loop.test.ts $M/people-http.test.ts $M/ui/person/use-people.test.tsx $M/ui/person/person.test.tsx $M/ui/person/people.test.tsx src/components/candidate/row-actions.test.tsx||khong-thay" ;;
    E3) echo "$M/greeting.test.ts $M/people-http.test.ts $M/inbox-http.test.ts $M/ui/person/use-people.test.tsx $M/ui/person/person.test.tsx $M/ui/person/people.test.tsx $M/ui/inbox src/components/candidate/own-press.test.tsx src/components/candidate/second-press.test.tsx tests/gui-ra-ngoai-co-dau.test.ts|ket-ban-hop-thu ket-ban-api|mot-lan-bam tim cham hop-thu" ;;
    E4) echo "|ket-ban ket-ban-api|da-moi hop-thu cung-luc" ;;
    E5) echo "$M/relation.test.ts $M/relation-store.test.ts $M/ui/person/person.test.tsx services/zalo/test/task-table.test.ts|ket-ban-api ket-ban-chuyen-cuoc ket-ban-hop-thu hop-thu hop-thu-viec hop-thu-api|ket-cuc cham hop-thu" ;;
    E6) echo "|ket-ban-api|chua-noi" ;;
    E7) echo "$M/ui/person/use-people.test.tsx $M/ui/person/person.test.tsx $M/people-http.test.ts|ket-ban ket-ban-ai-lam-gi ket-ban-api ket-ban-doc-viec bang-quyen bang-quyen-api|quyen" ;;
    E8) echo "$C/erase-item.test.tsx $C/erase-dialog.test.tsx $C/contacts-door.test.ts src/modules/contacts/contacts-http.test.ts $M/people-http.test.ts $M/ui/person/use-people.test.tsx $M/ui/person/person.test.tsx services/zalo/test/zalo-adapter.test.ts tests/ket-ban-trang-khach.test.ts|ket-ban-doc-viec ket-ban-chuyen-cuoc ket-ban-nhac-xoa ket-ban-khong-sot xoa-du-lieu-khong-sot zalo-cua-san|xoa du-lieu trang-khach" ;;
    E9) echo "$M/people-http.test.ts tests/zalo-khong-gui.test.ts tests/ket-ban-khong-hang-loat.test.ts||lan-luot" ;;
    E10) echo "tests/ket-ban-mot-tep-chu.test.ts||" ;;
    E11) echo "tests/ket-ban-thu-that.test.ts||" ;;
    E12) echo "src/components/candidate/row-actions.test.tsx tests/truoc-sau.test.tsx tests/truoc-sau-ba-man.test.tsx tests/behavior.test.tsx tests/ho-so-can.test.tsx tests/vong-doi-thao-tac.test.ts $M/ui/person/people.test.tsx|ket-ban-api ket-ban-doc-mot-lan|noi-tiep" ;;
  esac
}
SAMPLE=tests/e2e/ket-ban.spec.ts
# One case of «Trước» and «Sau» on each real screen with a table, on the sample company as well.
WALK=tests/e2e/ket-ban-truoc-sau.spec.ts
# The screens an eval promises to measure on: one of its own browser files has to open each of them.
man() {
  case "$1" in
    E1|E2|E6) echo "inventory contacts" ;;
    E3|E4|E10) echo "inventory contacts inbox" ;;
    E5) echo "inbox" ;;
  esac
}
# What opens a screen in a browser file: the helpers of ket-ban-san.ts, or its address.
mo() {
  case "$1" in
    inventory) echo '(openUnit|lookUp)\(|goto\([^;]*/inventory|`/inventory\?' ;;
    contacts) echo 'openContacts?\(|goto\([^;]*/contacts' ;;
    inbox) echo 'openInbox\(|goto\([^;]*/inbox' ;;
  esac
}
HELPERS="tests/e2e-db/ket-ban-san.ts tests/e2e/ket-ban-trang-thai.ts tests/support/ket-ban-ai-lam-gi.ts"

# The tests of one eval, each run whole. Called before `&&`, where bash forgets `set -e`: each run stops at its own red.
chay() {
  local units dbs specs f
  local -a db=() pw=()
  IFS='|' read -r units dbs specs <<<"$(tep "$1")"
  for f in $dbs; do db+=("tests/db/$f.db.test.ts"); done
  for f in $specs; do pw+=("tests/e2e-db/ket-ban-$f.spec.ts"); done
  # shellcheck disable=SC2086
  [ -z "$units" ] || npx vitest run --coverage.enabled=false $units || return 1
  [ "${#db[@]}" = 0 ] || npx vitest run -c vitest.db.config.ts "${db[@]}" || return 1
  [ "${#pw[@]}" = 0 ] || npx playwright test -c playwright.db.config.ts --project=1440 "${pw[@]}"
}

danh_sach() {
  local all="$SAMPLE $WALK $HELPERS" id f units dbs specs bad=0
  for id in E1 E2 E3 E4 E5 E6 E7 E8 E9 E10 E11 E12; do
    IFS='|' read -r units dbs specs <<<"$(tep "$id")"
    all+=" $units"
    for f in $dbs; do all+=" tests/db/$f.db.test.ts"; done
    for f in $specs; do all+=" tests/e2e-db/ket-ban-$f.spec.ts"; done
  done
  for f in $all; do
    case "$f" in
      -*|\"*|*\") echo "a test is not run whole: $f" >&2; bad=1 ;;
      *) [ -e "$f" ] || { echo "$f is in a list and does not exist" >&2; bad=1; } ;;
    esac
  done
  local -a opens
  for id in E1 E2 E3 E4 E5 E6 E10; do
    IFS='|' read -r units dbs specs <<<"$(tep "$id")"
    opens=()
    for f in $specs; do opens+=("tests/e2e-db/ket-ban-$f.spec.ts"); done
    [ "$id" != E10 ] || opens=("$SAMPLE")
    for f in $(man "$id"); do
      grep -qE "$(mo "$f")" "${opens[@]}" || { echo "$id promises the screen $f and none of its browser files opens it" >&2; bad=1; }
    done
  done
  while IFS= read -r f; do
    [[ " $all " == *" $f "* ]] || { echo "$f is in no list" >&2; bad=1; }
  done < <(find tests -name 'ket-ban*' -type f | sort)
  return "$bad"
}
pha() { node "$R/pha.mjs" "$1"; }

case "${1:-}" in E[0-9]*) danh_sach ;; esac
case "${1:-}" in
  E1|E2|E3|E4|E8) chay "$1" && pha "$1" ;;
  # hop-thu-ban-chinh.mjs: the three tests of the inbox, against main.
  E5) node "$R/hop-thu-ban-chinh.mjs" && chay E5 && pha E5 ;;
  # hinh.mjs: the owner's part and the contacts, dot for dot what they were before this row.
  E6) chay E6 && pha E6 && node "$R/hinh.mjs" ;;
  E7) chay E7 && bash db/scripts/cach-ly.sh && pha E7 ;;
  # The breaks of «only one press at a time» are cases of the two static tests themselves, but for the doors.
  # tu-thu.mjs: this script ends red when any one of the commands it runs is red.
  E9) chay E9 && pha E9 && pha danh-sach && node "$R/tu-thu.mjs" ;;
  # No database named, as in `make e2e`: with the address of a .env.local the sample company would open the sign-in.
  E10) chay E10 && DATABASE_URL= npx playwright test "$SAMPLE" && python3 tools/proof_gate/check.py --root . && make ontology && pha E10 ;;
  E12) chay E12 && DATABASE_URL= npx playwright test "$WALK" --project=1440 && pha E12 ;;
  # The owner's trial, then the same steps with the fake Zalo on this very tree: what shows them may have changed since.
  E11) chay E11 && node "$R/doc-thu-that.mjs" && node "$R/thu-that.mjs" dien-lai ;;
  danh-sach) danh_sach ;;
  # The frames E10U judges.
  anh) KET_BAN_ANH="$PWD/.acceptance-runs/so-co-zalo-va-ket-ban/e10u" ZALO_RANG=anh.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  # The trial of E11 with the fake Zalo.
  dien-lai) node "$R/thu-that.mjs" dien-lai ;;
  *) echo "usage: chay.sh E1..E12 | danh-sach | anh | dien-lai (E10U is a ui-check)" >&2; exit 2 ;;
esac
