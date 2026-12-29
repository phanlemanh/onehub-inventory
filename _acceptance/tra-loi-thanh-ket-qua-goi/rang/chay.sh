#!/usr/bin/env bash
# The grading commands of tra-loi-thanh-ket-qua-goi (row ZL-6), one branch for each eval that is a script. A branch runs its test
# files whole; when all of them are green it runs the red side: pha.mjs breaks the product in a copy of the tree and asks for the
# pinned words.
#   bash …/rang/chay.sh E1..E11 | anh          each has its lane of Postgres (postgres_of); DB_LANE and DB_PORT name another
# No command here reaches the real Claude API: the key is empty for all of them.
# Exit: 0 when the branch gave what its eval expects, 1 otherwise, 2 for a call that measures nothing.
#
# `set -e` is off on purpose: bash also turns it off inside whatever stands left of && or || or in an `if`, so a red command in a
# function of several would be passed over. Every command of a branch goes through `xanh` or `do_` instead, which keep the failure.
# thu-chay.sh makes each of them fail once and asks this script to say so.
set -uo pipefail
cd "$(dirname "$0")/../../.." || exit 2
# A grading round starts the measures side by side, and two runs of one test file drop each other's scratch database: so there are
# five Postgres, and the measures of one of them wait for each other (the lock below). A database given in the environment is one for
# all: then they all wait. The dev server and the stand-in for Claude need nothing: every run claims ports of its own.
postgres_of() {
  case "$1" in
    E2 | E5 | E7) echo "zl6b 5771" ;;
    E1 | E4) echo "zl6c 5772" ;;
    E3 | E9 | E11 | E6) echo "zl6d 5773" ;; # E6 runs after every other one
    # The frames of E11U: whoever looks at them does so while the measures run, and may not wait for one of them.
    anh) echo "zl6e 5774" ;;
    *) echo "zl6 5606" ;; # E8, the longest
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")"
export ANTHROPIC_API_KEY= NO_COLOR=1 DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
RANG=_acceptance/tra-loi-thanh-ket-qua-goi/rang
fail=0

# xanh CMD…: has to be green. All of them run, so that one round tells every red one.
xanh() { "$@" || { echo "RED: $*" >&2; fail=1; }; }
# do_ CMD…: the red side. With a red test above it would prove nothing, and it takes the longest.
do_() { if [ "$fail" -ne 0 ]; then echo "not run, a test above is red: $*" >&2; else xanh "$@"; fi; }

# co FILE…: every one is there. vitest passes over a path that is not, runs the others and ends with 0.
co() {
  local file missing=0
  for file in "$@"; do [ -f "$file" ] || { echo "NO SUCH TEST FILE: $file" >&2; missing=1; }; done
  return "$missing"
}

# don_vi FILE…: unit tests, with no database to reach. db NAME…: tests/db/goi-y-tra-loi-NAME.db.test.ts. man NAME:
# tests/e2e-db/goi-y-tra-loi-NAME.spec.ts at 1440. Each one is a single command, whose status is the function's.
don_vi() { co "$@" && DATABASE_URL= npx vitest run --coverage.enabled=false "$@"; }
csdl() { co "$@" && npx vitest run -c vitest.db.config.ts "$@"; }
db() { csdl $(printf 'tests/db/goi-y-tra-loi-%s.db.test.ts ' "$@"); }
man() { npx playwright test -c playwright.db.config.ts --project=1440 "tests/e2e-db/goi-y-tra-loi-$1.spec.ts"; }
# The files of other rows that name every door, action or table one by one, with those of this row now among them.
db_chung() { csdl $(printf 'tests/db/%s.db.test.ts ' "$@"); }
man_chung() { npx playwright test -c playwright.db.config.ts --project=1440 "tests/e2e-db/$1.spec.ts"; }
# The same with the marks the repository holds, and not those of the tests: what is handed over.
man_khong_dau() { E2E_OWNER_REPLY_MARKS= npx playwright test -c playwright.db.config.ts --project=1440 "tests/e2e-db/goi-y-tra-loi-$1.spec.ts"; }
# With the measure and without the owner's word on the file of the transfer.
man_chua_xem() { E2E_OWNER_REPLY_MARKS=measured npx playwright test -c playwright.db.config.ts --project=1440 "tests/e2e-db/goi-y-tra-loi-$1.spec.ts"; }
trang_mau() { DATABASE_URL= npx playwright test "$@"; }
pha() { node "$RANG/pha.mjs" "$@"; }
doc() { node --conditions=react-server --import tsx "$RANG/doc-bao-cao.ts" "$@"; }

# A break of the reader of the paid measure counts only when the run is red and says the pinned words.
do_ghim() { # <words> <args of doc-bao-cao…>
  local words=$1 said; shift
  if said=$(doc "$@"); then echo "BREAK STAYED GREEN: $*"; return 1; fi
  if ! grep -qF "$words" <<<"$said"; then echo "BREAK WITHOUT «$words»: $*"; return 1; fi
  echo "red as it should be: $words"
}

# Every test of this row is run by a branch below, and none in part: a file nobody runs measures nothing.
T=tests/goi-y-tra-loi
branches=$(sed -n '/^case "/,$p' "$0")
for file in $T-*.test.ts $T-*.test.tsx tests/db/goi-y-tra-loi-*.db.test.ts tests/e2e-db/goi-y-tra-loi-*.spec.ts tests/e2e/goi-y-tra-loi*.spec.ts; do
  [ -e "$file" ] || continue
  name=${file##*goi-y-tra-loi-}
  case "$file" in
    tests/db/*) call="db( [a-z0-9-]+)* ${name%.db.test.ts}" ;;
    tests/e2e-db/*) call="man ${name%.spec.ts}" ;;
    tests/e2e/*) call="trang_mau( [^ ]+)* ${file}" ;;
    *) call="don_vi( [^ ]+)* \\\$T-${name}" ;;
  esac
  grep -Eq "(xanh|do_) $call( |\$)" <<<"$branches" || { echo "$file is in no branch of chay.sh" >&2; exit 2; }
done
if grep -E -- ' (-t|-g|--grep|--testNamePattern)( |=)' <<<"$branches" >&2; then
  echo "a command of chay.sh runs a file in part" >&2
  exit 2
fi

# A break that no longer fits the code that runs measures nothing: said here, before the hour the tests take.
case "${1:-}" in E10 | anh) ;; E[1-9] | E11) pha vua || exit 1 ;; esac

# The kernel holds the lock on descriptor 9 while this script or a child of it lives. E10 reads a report and needs no database.
case "${1:-}" in
  E[1-9] | E11 | anh)
    mkdir -p .acceptance-runs/tra-loi-thanh-ket-qua-goi || exit 1
    exec 9>".acceptance-runs/tra-loi-thanh-ket-qua-goi/csdl-$DB_PORT.lock" || exit 1
    DATABASE_URL= python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)' || { echo "no lock on Postgres $DB_PORT" >&2; exit 1; }
    ;;
esac

case "${1:-}" in
  # du-cho.mjs stands last: what still waits for another row does not keep the breaks from running.
  E1)
    xanh don_vi $T-chan.test.ts $T-loat.test.ts
    xanh db bang doc ngan
    xanh man hop-thu
    xanh man hom-nay
    do_ pha E1
    do_ pha trinh-duyet E1
    xanh node "$RANG/du-cho.mjs" E1
    ;;
  E2)
    xanh don_vi $T-gia.test.ts $T-chan.test.ts $T-loat.test.ts $T-khoi.test.tsx $T-chu.test.ts
    xanh db doc
    do_ pha E2
    ;;
  E3)
    xanh don_vi $T-can.test.ts
    xanh db doc ghi
    xanh man can
    do_ pha E3
    do_ pha trinh-duyet E3
    ;;
  E4)
    xanh don_vi tests/zalo-khong-gui.test.ts
    xanh don_vi $T-ngan.test.tsx $T-khoi.test.tsx src/modules/messaging/ui/inbox/drafts.test.tsx
    # «Sửa» on a computer: the unit's record in its call mode, on Today and beside a conversation.
    xanh don_vi $T-ho-so.test.tsx $T-hop-thu.test.tsx
    xanh db ghi quyen-sua
    xanh man ghi
    xanh man hom-nay
    do_ pha E4
    do_ pha trinh-duyet E4
    xanh node "$RANG/du-cho.mjs" E4
    ;;
  E5)
    xanh db bang ghi
    xanh man dut
    xanh man hom-nay
    do_ pha E5
    do_ pha trinh-duyet E5
    xanh node "$RANG/du-cho.mjs" E5
    ;;
  # It compares times of a real clock, two tenths of a second apart: run it with nothing beside it.
  E6)
    xanh don_vi $T-goi-may.test.ts tests/chay-lai-ci.test.ts
    xanh db bang doc
    xanh man may
    do_ pha E6
    do_ pha trinh-duyet E6
    ;;
  # The redaction of the import screen too: ZL-6 hides words with the same rules.
  E7)
    xanh don_vi $T-che.test.ts $T-ten.test.ts $T-dau.test.ts $T-doi-san.test.tsx src/modules/messaging/ui/reading-switch.test.tsx
    xanh don_vi tests/nap-tep-ai-ro-ri.test.ts tests/nap-tep-ai-cho-qua.test.ts tests/nap-tep-ai-siet-bai.test.ts
    xanh db doc
    xanh man cong-tac
    xanh man_khong_dau cong-tac
    xanh man_chua_xem cong-tac
    do_ pha E7
    do_ pha trinh-duyet E7
    ;;
  # The tool that breaks a rule of the database is measured here, where it is used most.
  E8)
    xanh don_vi $T-pha.test.ts tests/giao-trang-quyen.test.tsx src/modules/identity/permissions.test.ts src/modules/identity/permission-table.test.ts src/modules/identity/permitted-action.test.tsx
    xanh db bang doc ghi noi-zl3 tinh-mot-lan
    xanh db_chung khoa-ban-giao go-thanh-vien giao-man dang-nhap hop-thu nhan-chu-nha-cua
    xanh bash db/scripts/cach-ly.sh
    xanh man quyen
    xanh man_chung giao-san-khac
    do_ pha E8
    do_ pha trinh-duyet E8
    ;;
  E9)
    xanh don_vi $T-goi-may.test.ts
    xanh db bang
    xanh db_chung xoa-du-lieu-khong-sot
    xanh man dau-vet
    do_ pha E9
    do_ pha trinh-duyet E9
    ;;
  # The paid measure: only its report is read.
  E10)
    xanh don_vi $T-cham.test.ts
    xanh doc
    do_ do_ghim "wrong price suggested" --pha sai-gia
    do_ do_ghim "message missing from the run" --pha bot-tin
    do_ do_ghim "measured another version" --pha doi-cau-lenh
    ;;
  # The sample pages open without a sign-in only when no database is named.
  E11)
    xanh don_vi $T-chu.test.ts $T-khoi.test.tsx src/modules/messaging/reply-http.test.ts src/modules/messaging/ui/inbox/inbox-api.test.ts src/modules/messaging/ui/reading-switch.test.tsx tests/link-types.test.ts tests/ghi-cuoc-goi-mo-hinh.test.ts
    # The App Shell loads the doors of the inbox, and with them those of this row.
    xanh don_vi tests/mot-lan-doc.test.tsx tests/bang-hang-khong-du-quyen.test.tsx tests/bang-hang-khong-du-quyen-doi-chung.test.tsx
    # What a person wrote in the panel outlives the conversation on the screen: the whole inbox around it.
    xanh don_vi src/modules/messaging/ui/inbox/inbox-screen.test.tsx src/modules/messaging/ui/inbox/drafts.test.tsx
    xanh trang_mau tests/e2e/goi-y-tra-loi.spec.ts
    xanh man cong-tac
    xanh man_khong_dau cong-tac
    xanh man_chua_xem cong-tac
    xanh man hom-nay
    xanh python3 tools/proof_gate/check.py --root .
    xanh make ontology
    do_ pha E11
    do_ pha trinh-duyet E11
    xanh node "$RANG/du-cho.mjs" E11
    ;;
  # The frames E11U judges.
  anh)
    export ZL6_ANH="$PWD/.acceptance-runs/tra-loi-thanh-ket-qua-goi/e11u" ZL6_RANG=anh.pw.ts
    xanh npx playwright test -c "$RANG/playwright.config.ts"
    xanh env E2E_OWNER_REPLY_MARKS= npx playwright test -c "$RANG/playwright.config.ts"
    ;;
  *) echo "usage: chay.sh E1..E11 | anh (E11U is a ui-check, E12 is a command of the kit)" >&2; exit 2 ;;
esac
exit "$fail"
