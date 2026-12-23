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

# pw <name> <playwright args...>: one Playwright run, list output to <name>.log and the JSON report to <name>.json.
pw() {
  local name="$1"
  shift
  PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/$name.json" npx playwright test -c playwright.db.config.ts "$@" \
    --retries=0 --workers=1 --reporter=list,json >"$OUT/$name.log" 2>&1
  local code=$?
  grep -E "K-RF5|K-CHE|^\s+[0-9]+ (passed|failed|flaky|skipped)" "$OUT/$name.log"
  return "$code"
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
    db_len
    pw e1 "$RF5" -g "$RF5_TITLE" --project=1440 --project=360
    code=$?
    node "$R/kiem-goi.mjs" --json "$OUT/e1.json" --kho 1440,360 || exit 1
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
    node "$R/bao.mjs" --tu-kiem || exit 1
    db_len
    pw e4-rf5-1440 "$RF5" -g "$RF5_TITLE" --project=1440 --repeat-each=20
    pw e4-rf5-360 "$RF5" -g "$RF5_TITLE" --project=360 --repeat-each=5
    pw e4-che-1440 "$CHE" --project=1440 --repeat-each=10
    fail=0
    node "$R/bao.mjs" "$OUT/e4-rf5-1440.json" --nhom "RF5 1440" --du-an 1440 --ten "$RF5_TITLE" --can 20 || fail=1
    node "$R/bao.mjs" "$OUT/e4-rf5-360.json" --nhom "RF5 360" --du-an 360 --ten "$RF5_TITLE" --can 5 || fail=1
    node "$R/bao.mjs" "$OUT/e4-che-1440.json" --nhom "che-menu 1440" --du-an 1440 --ten "$CHE_TITLE" --can 10 || fail=1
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
