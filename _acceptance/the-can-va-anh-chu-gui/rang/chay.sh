#!/usr/bin/env bash
# Grading commands of the-can-va-anh-chu-gui (row ZL-7), one case for each eval that is a script. Each case runs its files whole, then
# the red side: pha.mjs changes the product in a copy of the tree and asks for the pinned words.
# Every command of a function ends with `|| return 1`, and the cases never join two with `&&`: behind `&&`, `||` or `if` bash
# no longer stops inside a function, and a red test in the middle ends with 0. tests/the-can-anh-lenh-cham.test.ts holds this.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts the measures side by side, and two runs of one test file drop each other's scratch database: so there are
# five Postgres, and the measures of one of them wait for each other (the lock below). A database given in the environment is one for
# all: then they all wait. As in hop-thu-giao-va-quyen (ZL-3).
postgres_of() {
  case "$1" in
    E7 | E8) echo "zl7b 5741" ;;
    E3 | E4 | E9) echo "zl7c 5742" ;; # E4 runs after every other one
    E2 | E6) echo "zl7d 5743" ;;
    # The frames of E9U: whoever looks at them does so while the measures run, and may not wait for one of them.
    anh | anh-mau) echo "zl7e 5744" ;;
    *) echo "zl7 5607" ;; # E1 and E5
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")"
export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
R=_acceptance/the-can-va-anh-chu-gui/rang
M=src/modules/messaging
I=$M/ui/inbox

# db NAME...: tests/db/NAME.db.test.ts, whole. man NAME: tests/e2e-db/the-can-anh-NAME.spec.ts, whole, at 1440.
# vitest leaves out a file that is not there, and ends with 0: each one is looked for first.
co_that() {
  local file
  for file in "$@"; do [ -f "$file" ] || { echo "$file: not written yet" >&2; return 1; }; done
}
db() {
  local name files=()
  for name in "$@"; do files+=("tests/db/$name.db.test.ts"); done
  co_that "${files[@]}" || return 1
  npx vitest run -c vitest.db.config.ts "${files[@]}" || return 1
}
don_vi() {
  co_that "$@" || return 1
  DATABASE_URL= npx vitest run --coverage.enabled=false "$@" || return 1
}
man() {
  local file="the-can-anh-$1.spec.ts"
  co_that "tests/e2e-db/$file" || return 1
  ZALO_RANG="$file" npx playwright test -c "$R/playwright.config.ts" || return 1
}
pha() { node "$R/pha.mjs" "$@" || return 1; }

# Every test of this row is run by a case below, and none in part: a file nobody runs measures nothing.
cases=$(sed -n '/^case "/,$p' "$0")
for file in tests/db/the-can-anh-*.db.test.ts tests/e2e-db/the-can-anh-*.spec.ts tests/the-can-anh-*.test.ts; do
  name=$(basename "$file")
  case "$file" in
    tests/db/*) call="db( [a-z-]+)* ${name%.db.test.ts}" ;;
    tests/e2e-db/*) call="man $(sed 's/^the-can-anh-//; s/\.spec\.ts$//' <<<"$name")" ;;
    # The test of this very command is run by `make test`.
    tests/the-can-anh-lenh-cham.test.ts) continue ;;
    *) call="$file" ;;
  esac
  grep -Eq "(^|[^a-z_])$call([^a-z-]|$)" <<<"$cases" \
    || { echo "$file is in no case of chay.sh" >&2; exit 2; }
done
if grep -E -- ' (-t|-g|--grep|--testNamePattern)( |=)' <<<"$cases" >&2; then
  echo "a command of chay.sh runs a file in part" >&2
  exit 2
fi

# A break that no longer fits the code that runs measures nothing: said here, before the hour the tests take.
case "${1:-}" in anh | anh-mau) ;; *) pha vua ;; esac

# The kernel holds the lock on descriptor 9 while this script or a child of it lives.
case "${1:-}" in
  E[1-9] | anh | anh-mau)
    mkdir -p .acceptance-runs/the-can-va-anh-chu-gui
    exec 9>".acceptance-runs/the-can-va-anh-chu-gui/csdl-$DB_PORT.lock"
    DATABASE_URL= python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
    ;;
esac

case "${1:-}" in
  E1)
    don_vi src/modules/sharing/unit-card.test.ts $M/card-store.test.ts tests/the-can-anh-mot-luat.test.ts
    db the-can-anh-the
    man the
    pha E1
    pha trinh-duyet E1
    ;;
  E2)
    don_vi $M/card-store.test.ts $M/inbox-http.test.ts $I/unit-card.test.tsx $I/write-box.test.tsx $I/drafts.test.tsx $I/card-lost.test.tsx $I/kept-press.test.ts $I/press-rule.test.ts \
      $I/inbox-screen.test.tsx
    db the-can-anh-cua the-can-anh-hai-lop the-can-anh-roi-kho giao-man
    man the
    pha E2
    pha trinh-duyet E2
    ;;
  E3)
    don_vi $M/card-store.test.ts src/modules/listings/as-shown.test.ts $I/write-box.test.tsx $I/inbox-screen.test.tsx
    db the-can-anh-tin the-can-anh-the the-can-anh-cua the-can-anh-hai-lop khoa-ban-giao khoa-ban-giao-pha giao-quyen-tim-moi
    man doi-can
    pha E3
    pha trinh-duyet E3
    ;;
  # Its thirty seconds are of a real clock: run it with nothing beside it.
  E4)
    don_vi src/lib/pictures/read.test.ts $M/photos-http.test.ts $M/photo-groups.test.ts $I/photo-group.test.tsx $I/photo-doors.test.ts \
      $I/use-picture.test.tsx services/zalo/test/zalo-adapter.test.ts tests/zalo-khong-gui.test.ts tests/the-can-anh-nguon-cua.test.ts \
      tests/pictures-from-fake-zalo.test.ts
    db the-can-anh-cua the-can-anh-anh the-can-anh-hai-lop
    man xem
    pha E4
    pha trinh-duyet E4
    ;;
  # The isolation suite with it: the two tables of this row are asked by another company and by the role of the service. So are the
  # doors of the inbox, those of this row among them.
  E5)
    don_vi $M/photos-http.test.ts $I/photo-group.test.tsx $I/use-add-photos.test.tsx $I/photo-copy.test.ts tests/the-can-anh-nguon-cua.test.ts
    db the-can-anh-nguon the-can-anh-anh the-can-anh-cua the-can-anh-hai-lop the-can-anh-hai-san giao-san-khac
    bash db/scripts/cach-ly.sh || exit 1
    man them
    pha E5
    pha trinh-duyet E5
    ;;
  E6)
    don_vi $M/photos-http.test.ts $I/use-add-photos.test.tsx
    db the-can-anh-cua the-can-anh-nguon the-can-anh-hai-lop
    man khach
    pha E6
    pha trinh-duyet E6
    ;;
  E7)
    don_vi src/lib/pictures/read.test.ts $M/photos-http.test.ts $I/photo-group.test.tsx $I/photo-group-lost.test.tsx $I/use-add-photos.test.tsx $I/use-picture.test.tsx $I/photo-copy.test.ts \
      services/zalo/test/zalo-adapter.test.ts
    db the-can-anh-cua the-can-anh-anh
    man loi
    pha E7
    pha trinh-duyet E7
    ;;
  E8)
    don_vi tests/the-can-anh-don-byte.test.ts $M/photos-http.test.ts $M/ui/person/erase-photos.test.tsx \
      src/modules/contacts/ui/erase-photos.test.tsx src/modules/contacts/ui/erase-dialog.test.tsx tests/anh-can-giao-dien.test.tsx
    db the-can-anh-nguon the-can-anh-anh the-can-anh-cua the-can-anh-hai-lop the-can-anh-da-go
    man xoa
    man hop-xoa
    pha E8
    pha trinh-duyet E8
    ;;
  # The sample pages: with a database address in the tree's own .env they would open the sign-in page.
  E9)
    don_vi $I/unit-card.test.tsx $I/photo-copy.test.ts $I/photo-group.test.tsx $I/inbox-screen.test.tsx tests/hop-thu-trang.test.tsx \
      src/modules/contacts/ui/erase-photos.test.tsx tests/language.test.ts tests/the-can-anh-bang-trang-thai.test.ts tests/the-can-anh-chup-truoc.test.ts
    DATABASE_URL= npx playwright test tests/e2e/the-can-anh.spec.ts
    DATABASE_URL= make ontology
    pha trang-thai
    ;;
  E10)
    don_vi tests/the-can-anh-thu-that.test.ts
    DATABASE_URL= node "$R/doc-thu-that.mjs"
    ;;
  # The frames E9U judges, taken before the round on the very commit that is graded. kiem-anh.sh writes that commit beside them,
  # and only once this run is green and none of anh.txt is missing.
  anh)
    export THE_CAN_ANH="$PWD/.acceptance-runs/the-can-va-anh-chu-gui/e9u"
    DATABASE_URL= bash "$R/kiem-anh.sh" don
    ZALO_RANG=anh.pw.ts npx playwright test -c "$R/playwright.config.ts"
    DATABASE_URL= bash "$R/kiem-anh.sh" dong
    ;;
  # The picture pairs of chung-minh-man.md.
  anh-mau)
    THE_CAN_ANH="$PWD/.acceptance-runs/the-can-va-anh-chu-gui/anh-mau" ZALO_RANG=anh-mau.pw.ts npx playwright test -c "$R/playwright.config.ts"
    ;;
  # Before a round, no database and no browser: what the measures stand on is in the `paths` of their evals.
  kiem)
    DATABASE_URL= node "$R/canh.mjs"
    ;;
  *)
    echo "usage: chay.sh E1..E10 | anh (E9U is a ui-check) | anh-mau | kiem" >&2
    exit 2
    ;;
esac
