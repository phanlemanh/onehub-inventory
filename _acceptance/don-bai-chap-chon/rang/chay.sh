#!/usr/bin/env bash
# The evals of don-bai-chap-chon, one id per call: bash _acceptance/don-bai-chap-chon/rang/chay.sh <E1..E6>
# E1, E4, E5 and E6 also run their red side, on the sources of main as the branch was cut from it (2973a26ac) or on a copy
# broken in one way, and fail when it does not go red with its pinned message. E2 and E3 use this record's lane
# (make db-up DB_LANE=tbm DB_PORT=5652) unless the caller names another.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
R=_acceptance/don-bai-chap-chon/rang
OUT=.acceptance-runs/don-bai-chap-chon
BASE=2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6
mkdir -p "$OUT"

# do_do <label> <number of pinned lines> <pinned text> <command...>: must exit 1 with that many lines holding the text.
do_do() {
  local nhan="$1" so="$2" ghim="$3" log code n
  shift 3
  log="$("$@" 2>&1)"
  code=$?
  n="$(grep -cF -- "$ghim" <<<"$log")"
  if [ "$code" != 1 ] || [ "$n" != "$so" ]; then
    echo "chay.sh: chiều đỏ không đỏ ($nhan): thoát $code, $n dòng, cần 1 và $so dòng «$ghim»" >&2
    printf '%s\n' "$log" >&2
    exit 1
  fi
  echo "chay.sh: chiều đỏ ($nhan) đỏ đúng: $n dòng «$ghim»"
}

case "${1:-}" in
  E1) node "$R/cong.mjs" ;;
  E2) DB_LANE="${DB_LANE:-tbm}" DB_PORT="${DB_PORT:-5652}" node "$R/e8.mjs" lien ;;
  E3) DB_LANE="${DB_LANE:-tbm}" DB_PORT="${DB_PORT:-5652}" node "$R/e8.mjs" cham ;;
  E4)
    # The red side first: it says the reading can name a case, whatever the runs with #400 hold.
    do_do "13 lượt không có #400: tổng" 1 "sat-tran vitest: 5 ca" node "$R/sat-tran-vitest.mjs" --truoc
    do_do "13 lượt không có #400: đúng năm ca" 5 "dưới trần chung: tests/vong-doi-thao-tac.test.ts:" node "$R/sat-tran-vitest.mjs" --truoc
    node "$R/sat-tran-vitest.mjs"
    ;;
  E5)
    node "$R/sat-tran-e2e.mjs" || exit 1
    do_do "bản ở main: tổng" 1 "sat-tran e2e: 13 chỗ" node "$R/sat-tran-e2e.mjs" --goc "$BASE"
    do_do "bản ở main: 13 chỗ thiếu" 13 "thiếu hạn riêng: tests/e2e/" node "$R/sat-tran-e2e.mjs" --goc "$BASE"
    F=tests/e2e/ho-so-can.spec.ts
    { cat "$F"; printf '\ntest("ca cham moi", async ({ page }) => {\n  await page.goto("/");\n});\n'; } >"$OUT/ca-moi.ts"
    do_do "thêm một ca 20 giây không có hạn riêng" 1 "thiếu hạn riêng: $F:" \
      node "$R/sat-tran-e2e.mjs" --tep "$F=$OUT/ca-moi.ts" --them "$F|ca cham moi|20"
    sed 's/test\.setTimeout(90_000);/test.setTimeout(60_000);/' "$F" >"$OUT/han-60.ts"
    do_do "hạn riêng 60 giây" 1 "hạn khác 90000: $F:" node "$R/sat-tran-e2e.mjs" --tep "$F=$OUT/han-60.ts"
    ;;
  E6) node "$R/kiem-diff.mjs" && bash "$R/do-diff.sh" ;;
  *)
    echo "chay.sh: cần một mã E1..E6" >&2
    exit 2
    ;;
esac
