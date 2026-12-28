#!/usr/bin/env bash
# Grading commands of hop-thu-giao-va-quyen (row ZL-3), one case for each eval that is a script. Each case runs its files whole, then
# the red side: pha.mjs changes the product in a copy of the tree and asks for the pinned message.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# A grading round starts the measures side by side, and two runs of one test file drop each other's scratch database: so
# there are five Postgres, and the measures of one of them wait for each other. The kernel holds the lock on descriptor 9
# while this script or a child of it lives. A database given in the environment is one for all: then they all wait.
postgres_of() {
  case "$1" in
    E2 | E13 | E9) echo "zl3b 5721" ;;
    E10 | E6 | E4) echo "zl3c 5722" ;;
    E3 | E5 | E11 | E1) echo "zl3d 5723" ;;
    # The frames of E11U: whoever looks at them does so while the measures run, and may not wait out E7.
    anh | anh-mau) echo "zl3e 5724" ;;
    *) echo "zl3 5598" ;; # E7, the longest, and E8, which runs after every other one
  esac
}
read -r lane port <<<"$(postgres_of "${1:-}")"
export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
mkdir -p .acceptance-runs/hop-thu-giao-va-quyen
exec 9>".acceptance-runs/hop-thu-giao-va-quyen/csdl-$DB_PORT.lock"
python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
# How far the walk of the lock goes is written in duyet.mjs, not taken from whoever grades.
unset DEPTH LOTS SEED
R=_acceptance/hop-thu-giao-va-quyen/rang
M=src/modules/messaging
I=$M/ui/inbox

# vitest passes over a path that is not there and still exits 0, so every file is asked for before its runner starts.
need() {
  local path
  for path in "$@"; do
    [ -e "$path" ] || { echo "no such test: $path" >&2; exit 1; }
  done
}
# db NAME...: tests/db/NAME.db.test.ts, whole. man NAME: tests/e2e-db/giao-NAME.spec.ts, whole, at 1440.
db() {
  local files=("${@/#/tests/db/}")
  files=("${files[@]/%/.db.test.ts}")
  need "${files[@]}"
  npx vitest run -c vitest.db.config.ts "${files[@]}"
}
don_vi() { need "$@"; npx vitest run --coverage.enabled=false "$@"; }
man() { need "tests/e2e-db/giao-$1.spec.ts"; npx playwright test -c playwright.db.config.ts --project=1440 "tests/e2e-db/giao-$1.spec.ts"; }
pha() { node "$R/pha.mjs" "$@"; }
# song_song CMD CMD...: side by side, so that no part waits for another; every one has to pass.
song_song() {
  local pids=() part status=0
  for part in "$@"; do
    eval "$part" &
    pids+=($!)
  done
  for part in "${pids[@]}"; do wait "$part" || status=1; done
  return "$status"
}

# Every test of this row is run by a case below, and none in part: a file nobody runs measures nothing.
cases=$(sed -n '/^case "/,$p' "$0")
for file in tests/db/giao-*.db.test.ts tests/e2e-db/giao-*.spec.ts; do
  need "$file" # a pattern that fits nothing stands here as it is written
  name=$(basename "$file")
  case "$file" in
    tests/db/*) call="db( [a-z-]+)* ${name%.db.test.ts}" ;;
    *) call="man $(sed 's/^giao-//; s/\.spec\.ts$//' <<<"$name")" ;;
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

case "${1:-}" in
  E1) don_vi $M/places.test.ts $M/conversation.test.ts $I/places.test.ts $I/conversation-list.test.tsx \
      && db giao-man && man cho && pha E1 && pha trinh-duyet E1 ;;
  E2) don_vi $M/people-http.test.ts $M/inbox-http.test.ts $M/assign-http.test.ts $M/relation-store.test.ts $M/ui/person/people.test.tsx $M/ui/person/use-people.test.tsx \
      src/modules/identity/permissions.test.ts src/modules/identity/permission-table.test.ts tests/giao-trang-quyen.test.tsx \
      && db giao-ma-tran giao-doc-mot-lan giao-ai-thay giao-khoa giao-quyen-tim-moi bang-quyen bang-quyen-api && man quyen && man bon-noi && pha E2 && pha trinh-duyet E2 ;;
  E3) db giao-san-khac giao-ai-thay giao-cho-ai giao-guong giao-bon-ham && bash db/scripts/cach-ly.sh && man san-khac && pha E3 && pha trinh-duyet E3 ;;
  E4) don_vi $M/assign-http.test.ts $I/assign-screen.test.tsx $I/in-charge.test.tsx \
      && db giao-cho-ai giao-dong-da-don && man giao && pha E4 && pha trinh-duyet E4 ;;
  E5) don_vi $M/places.test.ts && db giao-ai-thay giao-mat-nguoi khoa-ban-giao go-thanh-vien nhan-can-doi-nguoi-giu && man doi-tay && pha E5 && pha trinh-duyet E5 ;;
  E6) don_vi $I/save-sender.test.tsx $I/conversation-list.test.tsx \
      && db giao-ai-thay giao-khoa giao-tin-cu giao-het-han giao-man && man nguoi-la && pha E6 && pha trinh-duyet E6 ;;
  # The pure rule first: every combination, every order of events, and the rule itself with each clause left out.
  E7) node "$R/khoa/duyet.mjs" \
      && don_vi tests/giao-luat-khoa.test.ts $M/lock.test.ts $M/sender-http.test.ts $I/lock-copy.test.ts $I/save-sender.test.tsx \
      $I/assign-screen.test.tsx $I/conversation-list.test.tsx \
      && song_song \
      "db giao-su-kien giao-cap-viec giao-gui-sau-tim giao-xac-nhan giao-het-han giao-chuyen-that giao-nguon-so giao-tao-lien-he giao-cua giao-khoa giao-ai-thay giao-quyen-tim-moi giao-phai-goi ket-ban ket-ban-chuyen-cuoc" \
      "man khoa && pha trinh-duyet E7" "pha E7" ;;
  # A real clock: run it with nothing beside it.
  E8) don_vi $I/viewers.test.tsx && db giao-cho-ai && man cung-mo && pha E8 && pha trinh-duyet E8 ;;
  E9) don_vi tests/zalo-khong-gui.test.ts && db giao-cho-ai && man khong-gui && pha E9 && pha trinh-duyet E9 ;;
  E10) db giao-cua-tra-loi giao-khoa giao-xac-nhan giao-nho-lien-he giao-xoa-dua xoa-du-lieu-khong-sot sua-go-xoa-du-lieu && man du-lieu && pha E10 && pha trinh-duyet E10 ;;
  # The sample pages: with a database address in the tree's own .env they would open the sign-in page.
  E11) don_vi $I tests/hop-thu-trang.test.tsx src/modules/identity/permission-page.test.ts tests/nav-roles.test.tsx tests/ap-0312/thanh-duoi-vai.test.ts \
      tests/language.test.ts && need tests/e2e/hop-thu.spec.ts && DATABASE_URL= npx playwright test tests/e2e/hop-thu.spec.ts && man ban-phim \
      && python3 tools/proof_gate/check.py --root . && make ontology && pha E11 ;;
  # The written answers of the stories too: the database is measured against the rule, so the rule has to be right.
  E13) don_vi $M/unlock-http.test.ts $I/unlock.test.tsx $I/lock-copy.test.ts $I/assign-screen.test.tsx \
      && song_song "node $R/khoa/duyet.mjs" "db giao-xac-nhan giao-so-chac giao-su-kien giao-chuyen-that giao-nguon-so giao-tin-cu" "man xac-nhan && pha trinh-duyet E13" "pha E13" ;;
  # The frames E11U judges.
  anh) HOP_THU_ANH="$PWD/.acceptance-runs/hop-thu-giao-va-quyen/e11u" ZALO_RANG=anh.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  # The picture pairs of chung-minh-man.md.
  anh-mau) HOP_THU_ANH="$PWD/.acceptance-runs/hop-thu-giao-va-quyen/anh-mau" ZALO_RANG=anh-mau.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  *) echo "usage: chay.sh E1..E11 | E13 | anh (E11U is a ui-check) | anh-mau" >&2; exit 2 ;;
esac
