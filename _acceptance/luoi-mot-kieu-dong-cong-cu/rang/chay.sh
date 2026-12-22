#!/usr/bin/env bash
# The grading bench of luoi-mot-kieu-dong-cong-cu (row BH-7), one step per eval. Run from anywhere in the repository:
#   bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E10|do-main|anh>
# Every check has its red twin in the same test, with the message pinned in evals.yaml, so a green step ran its red
# directions too. E9 breaks copies held in memory. E10 reads main's widths first, on a checkout of main inside
# .acceptance-runs, with the same browser on the same machine: a letter is not as wide on Linux as on macOS, so those
# numbers are never written into the test. `do-main` prints the heights AC-4 keeps in the test (MAIN_ROWS).
# The signed-in tests need this lane's Postgres: make db-up DB_LANE=h DB_PORT=5597 first, or another lane's numbers in
# DB_LANE and DB_PORT. No step writes into the record but `anh`. Exit: 0 when every run gave what the eval expects.
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$HERE/../../.."
ROOT=$PWD
SLUG=luoi-mot-kieu-dong-cong-cu
RECORD="${BH7_HO_SO:-_acceptance/$SLUG}"
RUNS=$ROOT/.acceptance-runs/$SLUG
SPEC=tests/e2e/luoi-mot-kieu.spec.ts
SPEC_DB=tests/e2e-db/luoi-mot-kieu.spec.ts
STEPS=tests/e2e/luoi-mot-kieu-buoc.ts
# The main this row is measured against, pinned: the tip of main the row last took in. Taking main in again moves this
# line in that same commit, by hand. A base worked out at run time would become the row's own tip once merged.
MAIN="${BH7_MAIN_SHA:-40202dc63ef2c74af7bd7c5343820362ecff7bde}"
PW=(npx playwright test --project=1440 --retries=0 --reporter=line)
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-h}" DB_PORT="${DB_PORT:-5597}" "$@"; }
PWDB=(lane npx playwright test -c playwright.db.config.ts --project=1440 --retries=0 --reporter=line)
UNIT=(npx vitest run --coverage.enabled=false)
fail=0

# <label> <command…>: the command must pass, and must have run something (a grep that matches nothing is not a pass), and
# skipped nothing: a step that names its tests has none to leave out.
green() {
  local label=$1; shift
  local out; out=$("$@" 2>&1); local code=$?
  grep -v "^\[WebServer\]" <<<"$out" | grep -vE "^\[[0-9]+/[0-9]+\]" | grep -vE "^\s*$" | tail -90
  if [ $code -eq 0 ] && grep -qE "[0-9]+ passed" <<<"$out" && ! grep -qE "[0-9]+ skipped" <<<"$out"; then echo "đạt: $label"
  else echo "KHÔNG đạt: $label (mã $code)"; fail=1; fi
}

modules() { [ -d "$1/node_modules" ] || cp -Rc node_modules "$1/node_modules" 2>/dev/null || cp -R node_modules "$1/node_modules"; }
# Main's own checkout, with this row's test and its shared steps laid beside it; every other file is main's.
main_tree() {
  DIR=$RUNS/main-$MAIN
  if [ ! -f "$DIR/package.json" ]; then
    mkdir -p "$DIR" && git archive "$MAIN" | tar -x -C "$DIR" || { echo "cannot read main at $MAIN"; return 1; }
  fi
  modules "$DIR" && cp "$STEPS" "$DIR/$STEPS" && cp "$SPEC_DB" "$DIR/$SPEC_DB"
}
read_main() {
  main_tree || return 1
  rm -f "$RUNS/main.json"
  (cd "$DIR" && BH7_GHI=$RUNS/main.json "${PWDB[@]}" "$SPEC_DB" --grep "main · " 2>&1 | grep -E "passed|failed|Error")
  [ -s "$RUNS/main.json" ] || { echo "nothing read on main $MAIN"; return 1; }
  echo "main $MAIN đo xong: $RUNS/main.json"
}

case "${1:-}" in
  E1) green "E1 một kiểu dòng công cụ ở 1024 và 1440; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-1 · " ;;
  E2) green "E2 không còn nút «Cột», ô tích trong «Hiển thị»; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-2 · " ;;
  E3)
    green "E3 điện thoại: chữ, vùng bấm, menu trọn màn; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-3 · "
    green "E3 hàng công cụ điện thoại của Bảng hàng như BH-4" "${PW[@]}" tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts --grep "AC-9 · phone and keys: " ;;
  E4)
    green "E4 đường kẻ trên, phần dòng không thấp đi; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-4 · "
    green "E4 sàn chiều cao của khung" "${PW[@]}" tests/e2e/khung-luoi-3.spec.ts --grep "AC-1 · " ;;
  E5) green "E5 nút việc chính: cỡ, không biểu tượng, vai; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-5 · " ;;
  E6)
    green "E6 hồ sơ mở và toàn màn hình; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-6 · "
    green "E6 toàn màn hình của một bảng Cài đặt; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-6 · " ;;
  E7) green "E7 bàn phím, tên, trợ năng sáng và tối; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-7 · " ;;
  E8) green "E8 mọi bảng đã khai, không nút cột riêng, một thứ tự; chiều đỏ" "${UNIT[@]}" tests/luoi-mot-kieu.test.tsx ;;
  E9) python3 "$HERE/quet.py" . "$RECORD" "$MAIN" || fail=1; python3 "$HERE/quet.py" . "$RECORD" "$MAIN" --do || fail=1 ;;
  E10)
    green "E10 kéo, phím, trả về, nhớ riêng từng bảng; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "AC-10 · "
    if read_main; then
      BH7_MAIN=$RUNS/main.json green "E10 chưa kéo thì bằng main từng cột; chiều đỏ" "${PWDB[@]}" "$SPEC_DB" --grep "main · "
    else fail=1; fi ;;
  do-main)
    read_main && jq -r '.rows | to_entries[] | "\(.key): \(.value)"' "$RUNS/main.json" || fail=1 ;;
  anh)
    for when in truoc sau; do mkdir -p "$RECORD/evidence/$when"; done
    if main_tree && cd "$DIR"; then
      BH7_ANH_TRUOC=1 BH7_ANH="$ROOT/$RECORD/evidence/truoc" green "ảnh trước" "${PWDB[@]}" "$SPEC_DB" --grep "pictures: "
      cd "$ROOT" || exit 1
    else fail=1; fi
    BH7_ANH="$ROOT/$RECORD/evidence/sau" green "ảnh sau" "${PWDB[@]}" "$SPEC_DB" --grep "pictures: "
    ls "$RECORD/evidence/truoc" "$RECORD/evidence/sau" ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E10|do-main|anh>" >&2; exit 2 ;;
esac
exit $fail
