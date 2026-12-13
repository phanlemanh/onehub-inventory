#!/usr/bin/env bash
# The evals of e2e-main-het-gio, one id per call: bash _acceptance/e2e-main-het-gio/rang/chay.sh <E1..E5>
# E1–E3 also run their red side on the same objects (the merge-base copy, or a copy broken in one way) and fail when a
# red side does not go red with its pinned message: a measure that never went red proves nothing.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
R=_acceptance/e2e-main-het-gio/rang
OUT=.acceptance-runs/e2e-main-het-gio
mkdir -p "$OUT"
# The red sides compare with main as it stood before this row's code (a4d0ce1b, the merge-base when the row was cut;
# main has not touched the two files since). Pinned, not worked out at run time: after the merge the merge-base is
# HEAD itself, and a red side read from it would be the green file.
BASE="${E2E_MAIN_BASE:-a4d0ce1bd15257eb349b111680d8e9624c777330}"
# kiem_moc: the pinned base must be an ancestor of HEAD, or a rebuilt branch would compare with the wrong tree.
kiem_moc() {
  # An ancestor has no commit that HEAD lacks: HEAD..BASE is empty. An unknown sha fails rev-list and lands here too.
  [ "$(git rev-list --count "HEAD..$BASE" 2>/dev/null)" = 0 ] || {
    echo "chay.sh: mốc so $BASE không phải tổ tiên của HEAD — nhánh đã bị dựng lại, ghim lại mốc" >&2
    exit 2
  }
}
# imports_tuyet_doi <file>: rewrite the copy's relative imports to absolute paths, so it can live under $OUT.
imports_tuyet_doi() {
  sed -i '' -e "s#from \"\./#from \"$PWD/tests/e2e/#g" -e "s#from \"\.\./\.\./#from \"$PWD/#g" "$1"
}

# do_do <label> <pinned text> <command...>: the command must exit 1 and print the pinned text.
do_do() {
  local nhan="$1" ghim="$2"
  shift 2
  local log
  log="$("$@" 2>&1)"
  local code=$?
  if [ "$code" != 1 ] || ! grep -qF -- "$ghim" <<<"$log"; then
    echo "chay.sh: chiều đỏ không đỏ ($nhan): thoát $code, cần 1 với «$ghim»" >&2
    printf '%s\n' "$log" >&2
    exit 1
  fi
  echo "chay.sh: chiều đỏ $nhan đỏ đúng: $(grep -F -- "$ghim" <<<"$log" | head -1)"
}

case "${1:-}" in
  E1)
    kiem_moc
    node "$R/kiem-dong-lop.mjs" tests/e2e/nut-cho-do.ts || exit 1
    git show "$BASE:tests/e2e/nut-cho-do.ts" >"$OUT/nut-cho-do.goc.ts"
    do_do "1 (gốc nhánh)" "dongLop chờ lớp đầu tiên: $OUT/nut-cho-do.goc.ts:" \
      node "$R/kiem-dong-lop.mjs" "$OUT/nut-cho-do.goc.ts"
    sed 's/await dongLop(page, before);/await dongLop(page, 0);/' tests/e2e/nut-cho-do.ts >"$OUT/nut-cho-do.so0.ts"
    do_do "2 (gọi với 0)" "dongLop nhận số lớp không đếm trước lần bấm: $OUT/nut-cho-do.so0.ts:" \
      node "$R/kiem-dong-lop.mjs" "$OUT/nut-cho-do.so0.ts"
    ;;
  E2)
    kiem_moc
    node "$R/kiem-60.mjs" || exit 1
    # Red 1: main's spec, as a copy under $OUT with its imports made absolute.
    goc="$OUT/kiem-60-goc.ts"
    git show "$BASE:tests/e2e/may-giu-nut.spec.ts" >"$goc"
    imports_tuyet_doi "$goc"
    log="$(node "$R/kiem-60.mjs" --spec "$goc" 2>&1)"
    code=$?
    rm -f "$goc"
    n="$(grep -c 'thiếu 60 s:' <<<"$log")"
    if [ "$code" != 1 ] || [ "$n" != 19 ]; then
      echo "chay.sh: chiều đỏ không đỏ (1, gốc nhánh): thoát $code, $n dòng «thiếu 60 s:», cần 1 và 19" >&2
      printf '%s\n' "$log" >&2
      exit 1
    fi
    echo "chay.sh: chiều đỏ 1 (gốc nhánh) đỏ đúng: 19 dòng «thiếu 60 s:»"
    # Red 2: a measurement past 30 s on a walk that keeps 30 s.
    sed -E 's/^([0-9]+ [^ ]+ today[|]khach[|]1440) [0-9.]+s$/\1 31.0s/' \
      _acceptance/e2e-main-het-gio/so-do/luot-job-main.txt >"$OUT/luot-job-main.31.txt"
    do_do "2 (số đo 31 s)" "quá 20 s mà còn 30 s: today|khach|1440" \
      node "$R/kiem-60.mjs" --so-do "$OUT/luot-job-main.31.txt"
    # Red 3: the computer-width set written out by hand, so a new role does not reach it.
    tay="$OUT/kiem-60-tay.ts"
    node "$R/kiem-60/ke-tay.mjs" tests/e2e/may-giu-nut.spec.ts >"$tay" || { rm -f "$tay"; exit 2; }
    imports_tuyet_doi "$tay"
    log="$(node "$R/kiem-60.mjs" --spec "$tay" 2>&1)"
    code=$?
    rm -f "$tay"
    ghim="tập 60 s không đi theo sổ: thêm 1 vai, tăng 0 lượt"
    if [ "$code" != 1 ] || ! grep -qF -- "$ghim" <<<"$log"; then
      echo "chay.sh: chiều đỏ không đỏ (3, kê tay): thoát $code, cần 1 với «$ghim»" >&2
      printf '%s\n' "$log" >&2
      exit 1
    fi
    echo "chay.sh: chiều đỏ 3 (kê tay) đỏ đúng: $ghim"
    ;;
  E3)
    kiem_moc
    node "$R/kiem-diff.mjs" --base "$BASE" || exit 1
    sed 's/^const LAN = "khong-phien";$/const LAN = "khong-phien";\ntest.describe.configure({ retries: 1 });/' \
      tests/e2e/may-giu-nut.spec.ts >"$OUT/spec.retries.ts"
    do_do "1 (thêm retries)" "dòng thêm ngoài phép: test.describe.configure({ retries: 1 });" \
      node "$R/kiem-diff.mjs" --base "$BASE" --spec "$OUT/spec.retries.ts"
    grep -vF 'expect(ghiProblem(writes)).toBeNull();' tests/e2e/may-giu-nut.spec.ts >"$OUT/spec.bo-expect.ts"
    do_do "2 (bỏ expect)" "dòng bỏ ngoài phép: expect(ghiProblem(writes)).toBeNull();" \
      node "$R/kiem-diff.mjs" --base "$BASE" --spec "$OUT/spec.bo-expect.ts"
    ;;
  E4)
    PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e4.json" npx playwright test tests/e2e/may-giu-nut.spec.ts \
      --project=360 --project=414 --project=1024 --project=1440 --retries=0 --reporter=list,json
    code=$?
    node "$R/bao-e4.mjs" "$OUT/e4.json" || exit 1
    exit "$code"
    ;;
  E5)
    : "${E5_DB_LANE:?chay.sh: E5 cần E5_DB_LANE và E5_DB_PORT của một Postgres dùng-một-lần}"
    : "${E5_DB_PORT:?chay.sh: E5 cần E5_DB_PORT}"
    export DB_LANE="$E5_DB_LANE" DB_PORT="$E5_DB_PORT"
    con="onehub-inventory-db-$DB_LANE"
    sot() { docker exec "$con" psql -U postgres -tAc "select count(*) from pg_database where datname like 'cach_ly_%'"; }
    s="$(sot)" || exit 2
    if [ "$s" != "0" ]; then echo "chay.sh: E5: dãy $DB_LANE còn $s cơ sở cach_ly_% sót trước lượt chạy" >&2; exit 2; fi
    PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e5.json" npx playwright test -c playwright.db.config.ts \
      tests/e2e-db/may-giu-nut.spec.ts --project='vai-*' --retries=0 --reporter=list,json
    code=$?
    s="$(sot)" || exit 2
    if [ "$s" != "0" ]; then echo "chay.sh: E5: dãy $DB_LANE còn $s cơ sở cach_ly_% sót sau lượt chạy" >&2; exit 2; fi
    n="$(node -e 'const r=require(process.argv[1]);console.log(r.stats.expected)' "$PWD/$OUT/e5.json")"
    if [ "$code" != 0 ] || [ "${n:-0}" -lt 1 ]; then echo "chay.sh: E5 đỏ: thoát $code, $n ca xanh" >&2; exit 1; fi
    echo "chay.sh: E5 chạy trên dãy $DB_LANE (cổng $DB_PORT), $n ca xanh, 0 cơ sở cach_ly_% sót"
    ;;
  *)
    echo "chay.sh: cần một id: E1..E5" >&2
    exit 2
    ;;
esac
