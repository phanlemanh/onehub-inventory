#!/usr/bin/env bash
# Commands of the record giu-chu-khi-ho-so-dung-lai (row NQ-E), one per eval, run from the repository root.
# Usage: bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh <status|phone|link|gone|browser|people|kept|faults|shots>
# browser, people and shots need this lane's Postgres, started first: `make db-up DB_LANE=bl1 DB_PORT=5611`. DB_LANE and
# DB_PORT given by the caller win. Groups with a browser wait for each other on one lock.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-bl1}" DB_PORT="${DB_PORT:-5611}"
OUT="$PWD/.acceptance-runs/giu-chu-khi-ho-so-dung-lai"
mkdir -p "$OUT"
SPEC=tests/e2e-db/giu-chu-dang-go.spec.ts
PAGE=tests/giu-chu-dang-go/page.test.tsx
turn() {
  exec 9>"$OUT/browser.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
web() {
  [ -e "$SPEC" ] || { echo "no such test file: $SPEC" >&2; exit 3; }
  npx playwright test -c playwright.db.config.ts --project=1440 "$SPEC" --grep "$1"
}
vt() {
  local f
  for f in "$@"; do [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }; done
  npx vitest run "$@" --coverage.enabled=false --reporter=verbose
}
# One group of the page's cases. A name nobody has runs nothing and vitest still ends well: so the count is read.
group() {
  local log="$OUT/$1.$$.txt"
  npx vitest run "$PAGE" -t "^$1 " --coverage.enabled=false --reporter=verbose 2>&1 | tee "$log"
  grep -qE "Tests .*[1-9][0-9]* passed" "$log" || { echo "no case ran for the group $1" >&2; exit 3; }
}
case "${1:-}" in
  status)
    group status
    vt tests/status-menu-focus.test.tsx tests/cot-thu-hai-chi-noi-chon.test.tsx tests/the-loai-hinh-bang-hang.test.tsx
    ;;
  phone)
    group phone
    vt tests/giu-chu-dang-go/first-drawing.test.tsx tests/giu-chu-dang-go/table-on-phone.test.tsx tests/ngan-goi-hoi-truoc-khi-bo.test.tsx
    ;;
  link) group link ;;
  gone)
    group gone
    # The page inside the real frame, then AC-9 on the two other screens of the same table.
    vt tests/giu-chu-dang-go/in-frame.test.tsx tests/giu-chu-dang-go/other-screens.test.tsx
    ;;
  browser)
    turn
    web "(status|phone|link) · "
    # The screens without cards, whose table a phone draws and measures.
    npx playwright test --project=360 --project=414 tests/e2e/bang-tren-dien-thoai.spec.ts
    ;;
  people) turn; web "people · " ;;
  kept)
    vt tests/bam-quay-lai/*.test.ts* tests/hom-nay-dung-khung-chung/*.test.ts* tests/mot-khoi-mot-kieu/*.test.ts* \
      tests/status-menu*.test.ts* tests/cot-thu-hai*.test.ts* tests/the-loai-hinh-bang-hang*.test.ts* \
      tests/ghi-cuoc-goi*.test.ts* tests/hom-nay-khe-day*.test.ts* tests/loi-vao-ho-so*.test.ts* \
      tests/sua-go-xoa-du-lieu*.test.ts* tests/qua-moc-768*.test.ts* tests/mot-lan-luu/*.test.ts*
    ;;
  faults) python3 -I -B _acceptance/giu-chu-khi-ho-so-dung-lai/rang/faults.py "${@:2}" ;;
  shots)
    turn
    export NQE_SHOTS="${NQE_SHOTS:-$OUT/anh}"
    web "shots · "
    ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
