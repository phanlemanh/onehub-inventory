#!/usr/bin/env bash
# The evals of thong-bao-khong-che-menu, one id per call: bash _acceptance/thong-bao-khong-che-menu/rang/chay.sh <E1..E4>
# Browser cases run on the dossier's own Postgres lane (DB_LANE tbm, DB_PORT 5652), started here when its port is
# closed. Every new measure also runs its red side on a copy broken in one way, and fails when the red side does not go
# red with its pinned message: a measure that never went red proves nothing. Run artefacts go to
# .acceptance-runs/thong-bao-khong-che-menu/, never into the dossier.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
SLUG=thong-bao-khong-che-menu
R=_acceptance/$SLUG/rang
OUT=.acceptance-runs/$SLUG
mkdir -p "$OUT"
export NO_COLOR=1 DB_LANE=tbm DB_PORT=5652
RF5=tests/e2e-db/san-sang-ban.spec.ts
WORLD=tests/e2e-db/anh-can-the-gioi.ts
CHE=tests/e2e-db/thong-bao-che-menu.spec.ts
RF5_TITLE="Review Focus 5"
CHE_TITLE="a notice over a menu item"
# What the row is compared with: the branch point, or once the row is on main, the main it was merged into.
GOP=$(git log -s --first-parent --diff-merges=first-parent --diff-filter=A --format=%H -1 refs/remotes/origin/main -- "$CHE")
if [ -n "$GOP" ]; then
  BASE=$(git rev-parse "$GOP^1") SO=(--base "$BASE" --at "$GOP")
else
  BASE=$(git merge-base HEAD refs/remotes/origin/main) SO=()
fi

# do_do <label> <pinned text> <command...>: the command must exit 1 and print the pinned text.
do_do() {
  local nhan="$1" ghim="$2"
  shift 2
  local log code
  log="$("$@" 2>&1)"
  code=$?
  if [ "$code" != 1 ] || ! grep -qF -- "$ghim" <<<"$log"; then
    echo "chay.sh: chiều đỏ không đỏ ($nhan): thoát $code, cần 1 với «$ghim»" >&2
    printf '%s\n' "$log" >&2
    exit 1
  fi
  echo "chay.sh: chiều đỏ $nhan đỏ đúng: $(grep -F -- "$ghim" <<<"$log" | head -1)"
}

db_len() {
  nc -z localhost "$DB_PORT" 2>/dev/null && return 0
  make db-up >"$OUT/db-up.log" 2>&1 || { echo "chay.sh: không dựng được Postgres của lane $DB_LANE" >&2; exit 2; }
}

# pw <name> <playwright args...>: one Playwright run, list output to <name>.log and the JSON report to <name>.json. The
# files of an earlier run go first, so a run that dies leaves no report to read. The hydration guard of the
# configuration is named again here, because --reporter replaces the configured list.
pw() {
  local name="$1"
  shift
  rm -f "$OUT/$name.json" "$OUT/$name.log"
  PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/$name.json" npx playwright test -c playwright.db.config.ts "$@" \
    --retries=0 --workers=1 --reporter=list,json,./tests/e2e/gac-hydration.ts >"$OUT/$name.log" 2>&1
  local code=$?
  grep -E "K-RF5|K-CHE|gac-hydration:|^\s+[0-9]+ (passed|failed|flaky|skipped)" "$OUT/$name.log"
  return "$code"
}

# nhom <name> <label> <project> <title> <n> <playwright args...>: one group of E4. Green only when Playwright itself
# exits 0 and its report holds <n> green runs.
nhom() {
  local name="$1" nhan="$2" kho="$3" ten="$4" can="$5" code hong=0
  shift 5
  pw "$name" "$@"
  code=$?
  [ "$code" = 0 ] || { echo "chay.sh: Playwright thoát $code ở nhóm $nhan" >&2; hong=1; }
  node "$R/bao.mjs" "$OUT/$name.json" --nhom "$nhan" --du-an "$kho" --ten "$ten" --can "$can" || hong=1
  return "$hong"
}

# The red side of nhom, with a stand-in for npx: a green report of an earlier run lies ready, and Playwright dies
# before it writes one; then Playwright writes a green report and exits 1. Neither may pass. Control: a green report
# and exit 0 pass.
nhom_tu_kiem() {
  local mau="$R/mau/json-xanh-360.json" log
  cp "$mau" "$OUT/tu-kiem.json"
  log="$(npx() { return 137; }; nhom tu-kiem "RF5 360" 360 "$RF5_TITLE" 5 2>&1)" && { echo "chay.sh: chiều đỏ không đỏ (báo cáo cũ còn lại)" >&2; return 1; }
  grep -qF "bao: không đọc được báo cáo của RF5 360" <<<"$log" && grep -qF "Playwright thoát 137 ở nhóm RF5 360" <<<"$log" ||
    { echo "chay.sh: chiều đỏ sai thông điệp (báo cáo cũ còn lại): $log" >&2; return 1; }
  log="$(npx() { cp "$mau" "$PLAYWRIGHT_JSON_OUTPUT_NAME"; return 1; }; nhom tu-kiem "RF5 360" 360 "$RF5_TITLE" 5 2>&1)" && { echo "chay.sh: chiều đỏ không đỏ (mã thoát của Playwright)" >&2; return 1; }
  grep -qF "bao: RF5 360: 5/5 xanh" <<<"$log" && grep -qF "Playwright thoát 1 ở nhóm RF5 360" <<<"$log" ||
    { echo "chay.sh: chiều đỏ sai thông điệp (mã thoát của Playwright): $log" >&2; return 1; }
  (npx() { cp "$mau" "$PLAYWRIGHT_JSON_OUTPUT_NAME"; }; nhom tu-kiem "RF5 360" 360 "$RF5_TITLE" 5) >/dev/null 2>&1 ||
    { echo "chay.sh: đối chứng của nhom không xanh" >&2; return 1; }
  rm -f "$OUT/tu-kiem.json" "$OUT/tu-kiem.log"
  echo "chay.sh: nhom đỏ đúng khi Playwright chết mà báo cáo cũ còn, và khi báo cáo xanh mà Playwright thoát 1; đối chứng xanh"
}

case "${1:-}" in
  E1)
    node "$R/kiem-goi.mjs" || exit 1
    grep -vF "await thongBaoTat(page);" "$RF5" >"$OUT/rf5.khong-cho.ts"
    do_do "1 (Review Focus 5 không chờ)" "kiem-goi: Review Focus 5 mở menu ảnh khi chưa chờ thông báo tắt" \
      node "$R/kiem-goi.mjs" --tep "$RF5=$OUT/rf5.khong-cho.ts"
    awk '/export async function thongBaoTat/{f=1} f && /toHaveCount\(0\)/ {f=0; next} 1' "$WORLD" >"$OUT/world.khong-cho.ts"
    do_do "2 (thongBaoTat không chờ)" "kiem-goi: thongBaoTat không chờ thông báo biến mất" \
      node "$R/kiem-goi.mjs" --tep "$WORLD=$OUT/world.khong-cho.ts"
    sed 's|^  await thongBaoTat(page);$|  /* await thongBaoTat(page); */|' "$RF5" >"$OUT/rf5.trong-chu-thich.ts"
    do_do "3 (lời chờ nằm trong chú thích)" "kiem-goi: Review Focus 5 mở menu ảnh khi chưa chờ thông báo tắt" \
      node "$R/kiem-goi.mjs" --tep "$RF5=$OUT/rf5.trong-chu-thich.ts"
    awk '/export async function thongBaoTat/{f=1} f && /toHaveCount\(0\)/ {sub(/await expect/,"expect"); sub(/toHaveCount\(0\);/,"toHaveCount(0).catch(() => {});"); f=0} 1' "$WORLD" >"$OUT/world.nuot-loi.ts"
    do_do "4 (thongBaoTat nuốt lỗi)" "kiem-goi: thongBaoTat không chờ thông báo biến mất" \
      node "$R/kiem-goi.mjs" --tep "$WORLD=$OUT/world.nuot-loi.ts"
    db_len
    pw e1 "$RF5" -g "$RF5_TITLE" --project=1440 --project=360
    code=$?
    node "$R/kiem-goi.mjs" --json "$OUT/e1.json" --kho 1440,360 || exit 1
    sed 's/K-RF5 truoc-menu: thông báo 0/K-RF5 truoc-menu: thông báo 1/' "$OUT/e1.json" >"$OUT/e1.con-thong-bao.json"
    do_do "5 (log còn thông báo trước menu)" "kiem-goi: thiếu dòng truoc-menu ở 1440" \
      node "$R/kiem-goi.mjs" --json "$OUT/e1.con-thong-bao.json" --kho 1440,360
    node "$R/bao.mjs" "$OUT/e1.json" --nhom "RF5 1440" --du-an 1440 --ten "$RF5_TITLE" --can 1 || exit 1
    node "$R/bao.mjs" "$OUT/e1.json" --nhom "RF5 360" --du-an 360 --ten "$RF5_TITLE" --can 1 || exit 1
    exit "$code"
    ;;
  E2)
    db_len
    pw e2 "$CHE" --project=1440
    code=$?
    node "$R/bao.mjs" "$OUT/e2.json" --nhom "che-menu 1440" --du-an 1440 --ten "$CHE_TITLE" --can 1 || exit 1
    for dong in "K-CHE dieu-kien:" "K-CHE chieu-do:" "K-CHE chieu-xanh:"; do
      grep -qF "$dong" "$OUT/e2.log" || { echo "chay.sh: thiếu dòng «$dong» trong log E2" >&2; exit 1; }
    done
    exit "$code"
    ;;
  E3)
    node "$R/kiem-diff.mjs" ${SO[@]+"${SO[@]}"}
    code=$?
    [ "$code" = 0 ] || exit "$code"
    node "$R/two-way.mjs" ${SO[@]+"${SO[@]}"} || exit 1
    ;;
  E4)
    # The cover needs DT-2's record footer. DT-2's code reaches main in the same pull request as its dossier, and its
    # branch has been cut again since 500f6222a, so the tree is read for the dossier, not for one commit.
    git cat-file -e HEAD:_acceptance/ghi-cuoc-goi-moi-trang-thai/contract.md 2>/dev/null || {
      echo "chay.sh: cây chấm chưa có chân DT-2 (không có _acceptance/ghi-cuoc-goi-moi-trang-thai/ ở HEAD)" >&2
      exit 2
    }
    # The contract grades this measure on Mini M6, the machine that went red. Elsewhere it is a trial, and says so.
    may=$(hostname -s)
    if [ "$may" = mini-m6-02 ]; then
      echo "chay.sh: máy chấm: Mini M6 ($may)"
    else
      echo "chay.sh: LƯỢT THỬ: máy này là $may, không phải Mini M6 (mini-m6-02); không dùng làm bằng chứng của AC-4"
    fi
    node "$R/bao.mjs" --tu-kiem || exit 1
    nhom_tu_kiem || exit 1
    db_len
    fail=0
    nhom e4-rf5-1440 "RF5 1440" 1440 "$RF5_TITLE" 20 "$RF5" -g "$RF5_TITLE" --project=1440 --repeat-each=20 || fail=1
    nhom e4-rf5-360 "RF5 360" 360 "$RF5_TITLE" 5 "$RF5" -g "$RF5_TITLE" --project=360 --repeat-each=5 || fail=1
    nhom e4-che-1440 "che-menu 1440" 1440 "$CHE_TITLE" 10 "$CHE" --project=1440 --repeat-each=10 || fail=1
    # Control, information only: the old Review Focus 5 (as at $BASE), same tree, same machine. It runs from a
    # copy beside the real file and the copy is always taken away again.
    COPY=tests/e2e-db/rf5-doi-chung-k.spec.ts
    trap 'rm -f "$COPY"' EXIT
    if git show "$BASE:$RF5" >"$COPY" 2>/dev/null; then
      pw e4-doi-chung "$COPY" -g "$RF5_TITLE" --project=1440 --repeat-each=20 >/dev/null
      node "$R/bao.mjs" "$OUT/e4-doi-chung.json" --doi-chung --nhom "RF5 cũ" --du-an 1440 --ten "$RF5_TITLE" --can 20
    else
      echo "bao: RF5 cũ: không lấy được bản ở merge-base — đối chứng bỏ qua"
    fi
    rm -f "$COPY"
    exit "$fail"
    ;;
  *)
    echo "chay.sh: cần một mã E1..E4" >&2
    exit 2
    ;;
esac
