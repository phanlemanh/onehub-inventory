#!/usr/bin/env bash
# The measuring bench of bai-man-sinh-chay-song-song, one branch per eval of evals.yaml. Run from anywhere:
#   bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh <E1…E6>
# Each branch reads the real object, then every break its eval names on a throwaway copy (a detached checkout under
# .acceptance-runs/, or a copy of so-do/). A break counts only when its run exits non-zero and prints the pinned message.
# E2 opens a browser and a dev server; the others open neither. E3, E4 and E5 read the timed runs bam-gio.mjs left in
# so-do/ (SO_DO names another folder, for trying the bench before those runs exist).
# Exit: 0 when every run gave what its eval expects, 1 otherwise, 2 for a wrong argument.
set -uo pipefail
cd "$(dirname "$0")/../../.."
ROOT=$PWD
export NO_COLOR=1 FORCE_COLOR=0
SLUG=bai-man-sinh-chay-song-song
RANG=_acceptance/$SLUG/rang
SO_DO=${SO_DO:-$ROOT/_acceptance/$SLUG/so-do}
HOME_RUNS=.acceptance-runs/$SLUG
SUITE=tools/e2e_templates/suite.ts
GUARD=tests/bo-man-song-song.test.ts
SUA=(node "$ROOT/$RANG/sua.mjs")
PHA=(node "$ROOT/$RANG/pha.mjs")
MAN="admin-log appearance company-layer contacts handover inventory members my-companies nhap-tep not-found profile roles sent sign-in today"
fail=0 OUT=""
hong() { echo "KHÔNG đạt: $*"; fail=1; }

# What the row is compared with: the branch point, or once the row is on main, the main it was merged into.
# -s: without it git prints the merge's patch after its name once the row is on main.
GOP=$(git log -s --first-parent --diff-merges=first-parent --diff-filter=A --format=%H -1 refs/remotes/origin/main -- "$GUARD")
if [ -n "$GOP" ]; then AT=$GOP BASE=$(git rev-parse "$GOP^1"); else AT=HEAD BASE=$(git merge-base HEAD refs/remotes/origin/main); fi
[ -n "$BASE" ] || { echo "KHÔNG đạt: không đọc được gốc so sánh từ origin/main"; exit 1; }

COPIES=() THEM=() TMP=$(mktemp -d)
clean_up() {
  local x
  for x in "${COPIES[@]+"${COPIES[@]}"}"; do git worktree remove --force "$x" >/dev/null 2>&1; done
  rm -r "$TMP"
}
trap clean_up EXIT
trap 'exit 130' INT TERM

new_copy() { # <var> <commit>: a checkout with node_modules and the drawn files
  local dir="$ROOT/$HOME_RUNS/cay-$$-${#COPIES[@]}"
  mkdir -p "$HOME_RUNS"
  git worktree add -q --detach "$dir" "$2" >/dev/null || { echo "KHÔNG đạt: không dựng được bản sao cây ở $2"; exit 1; }
  COPIES+=("$dir")
  if [ "$(uname)" = Darwin ]; then cp -cR node_modules "$dir/node_modules"; else cp -a --reflink=auto node_modules "$dir/node_modules"; fi &&
    make -C "$dir" derived >/dev/null 2>&1 || { echo "KHÔNG đạt: không chuẩn bị được bản sao cây"; exit 1; }
  printf -v "$1" '%s' "$dir"
}
# do_do <label> <pinned message> <command…>: the command must fail and print the message.
do_do() {
  local nhan=$1 ghim=$2 code
  shift 2
  OUT=$("$@" 2>&1); code=$?
  if [ $code -ne 0 ] && grep -qF -- "$ghim" <<<"$OUT"; then echo "đỏ đúng: $nhan → $(grep -F -m1 -- "$ghim" <<<"$OUT" | sed 's/^[ +"]*//' | cut -c1-170)"
  else tail -15 <<<"$OUT"; hong "ca phá «$nhan»: mã $code, cần đỏ với «$ghim»"; fi
}
sua() { "${SUA[@]}" "$@" || hong "không đặt được ca phá ở $1"; }

e1() {
  local C id
  OUT=$(npx vitest run "$GUARD" --coverage.enabled=false --silent=false 2>&1) || { tail -20 <<<"$OUT"; hong "E1: bài gác đỏ trên cây thật"; }
  grep -E "^(so man|nhom): " <<<"$OUT"
  grep -qE "^nhom: [0-9]+ màn, [0-9]+ nhóm mỗi khổ, 4 khổ, 0 nhóm chứa hai màn, 0 màn bị xé$" <<<"$OUT" || hong "E1: bài gác không in dòng nhom"
  for id in $MAN; do
    [ -f "design/screens/$id.yaml" ] || hong "E1: sổ mất màn $id"
    grep -E "^so man: " <<<"$OUT" | grep -qE "[ ,]$id — " && hong "E1: màn $id không còn được phủ"
  done
  grep -E "^so man: " <<<"$OUT" | sed 's/^[^:]*: [^:]*: //' | tr ',' '\n' | grep -vE '^ *proto' && hong "E1: có màn ngoài proto không được phủ"
  new_copy C HEAD
  # Only the case that reads the real listing: the other one holds the pinned words in its own code.
  gac() { (cd "$C" && npx vitest run "$GUARD" -t "gives every covered screen" --coverage.enabled=false); }
  lanh() { git -C "$C" checkout -q -- "$SUITE" "$GUARD"; }
  gac >/dev/null 2>&1 || hong "E1: bài gác đỏ trên bản sao lành"
  sua "$C/$SUITE" $'  test.describe.configure({ mode: "parallel" });\n' ""
  do_do "bỏ chế độ song song" "một nhóm chứa nhiều màn: " gac; lanh
  sua "$C/$SUITE" $'test.describe(`man ${screen.id}`, () => {\n      test.describe.configure({ timeout: 90_000, mode: "default" });' $'test.describe(`man ${screen.id}`, () => {\n      test.describe.configure({ timeout: 90_000 });'
  do_do "bỏ giữ nhóm ở khối màn" "màn bị xé ra nhiều nhóm: " gac; lanh
  sua "$C/$SUITE" $'test.describe("vung hieu-chuan", () => {\n    test.describe.configure({ timeout: 90_000, mode: "default" });' $'test.describe("vung hieu-chuan", () => {\n    test.describe.configure({ timeout: 90_000 });'
  do_do "bỏ giữ nhóm ở khối hiệu chuẩn" "màn bị xé ra nhiều nhóm: hieu-chuan" gac; lanh
  sua "$C/$SUITE" 'skipReason(s, mode) === null)' 'skipReason(s, mode) === null && s.id !== "profile")'
  do_do "bỏ một màn khỏi danh sách được phủ" "màn không có nhóm: profile" gac; lanh
  sua "$C/$GUARD" 'root.allTests().map(' '[].map('
  do_do "danh sách rỗng" "không đọc được bài nào" gac; lanh
}

e2() {
  local C n m
  # No database, as the suite command `DATABASE_URL= make e2e` runs: with the one of a local .env file the screens ask for
  # a sign-in and their cases skip themselves.
  chay_that() { # <checkout> <report>
    (cd "$1" && DATABASE_URL='' PLAYWRIGHT_JSON_OUTPUT_FILE="$2" npx playwright test tests/e2e/screens/screens.spec.ts --project=1440 --retries=0 --reporter=json >/dev/null 2>"$2.err")
  }
  chay_that "$ROOT" "$TMP/moi.json" || { tail -5 "$TMP/moi.json.err"; hong "E2: bộ bài đỏ trên cây thật"; }
  OUT=$(node "$RANG/tien-trinh.mjs" "$TMP/moi.json" 2>&1) || hong "E2: cách xếp trên cây thật"
  echo "$OUT"; n=$(sed -nE 's/^chay: ([0-9]+) bài.*/\1/p' <<<"$OUT")
  new_copy C HEAD
  git show "$BASE:$SUITE" >"$C/$SUITE"
  chay_that "$C" "$TMP/cu.json" || { tail -5 "$TMP/cu.json.err"; hong "E2: bộ bài đỏ trên bản của main"; }
  do_do "bản của main" "cả bộ nằm trên 1 tiến trình" node "$RANG/tien-trinh.mjs" "$TMP/cu.json"
  m=$(sed -nE 's/^chay: ([0-9]+) bài.*/\1/p' <<<"$OUT")
  if [ "$n" = "$m" ] && [ "${n:-0}" -gt 200 ]; then echo "số bài chạy: $n, hai bên bằng nhau"; else hong "E2: số bài chạy $n và $m"; fi
}

# so_do_nhap <var>: a throwaway git repository holding a copy of the runs, so the ledger's history can be broken too.
so_do_nhap() {
  local kho
  kho=$(mktemp -d "$TMP/so-do.XXXX")
  cp "$SO_DO"/so-luot.jsonl "$SO_DO"/luot-*.json "$SO_DO"/luot-*.log.gz "$kho/" || { hong "không có bốn lượt bấm giờ trong $SO_DO"; exit 1; }
  git -C "$kho" init -q && luu "$kho"
  printf -v "$1" '%s' "$kho"
}
luu() {
  git -C "$1" add -A
  git -C "$1" -c user.name=nhap -c user.email=nhap@localhost commit -q -m "chore: throwaway copy" || hong "không lưu được kho nháp"
}
that() { # <label> <reading> <args…>
  local nhan=$1
  shift
  OUT=$(node "$RANG/doc-luot.mjs" "$@" 2>&1) || hong "$nhan"
  head -20 <<<"$OUT"
}
# pha <label> <pinned message> <reading> <arguments of pha.mjs, with DIR for the folder>
pha() {
  local nhan=$1 ghim=$2 doc=$3 d x a=()
  shift 3
  so_do_nhap d
  for x in "$@"; do a+=("${x/#DIR/$d}"); done
  "${PHA[@]}" "${a[@]}" || hong "không đặt được ca phá «$nhan»"
  luu "$d"
  do_do "$nhan" "$ghim" node "$RANG/doc-luot.mjs" "$doc" --dir "$d" "${THEM[@]+"${THEM[@]}"}"
}

e3() {
  local C DO
  DO=$(node -e 'const l=require("fs").readFileSync(process.argv[1],"utf8").split("\n").filter(Boolean).map((x)=>JSON.parse(x)).filter((x)=>x.k==="mo");console.log(l.at(-1).commit)' "$SO_DO/so-luot.jsonl") || { hong "E3: không đọc được commit đã đo"; return; }
  new_copy C "$DO"
  (cd "$C" && E2E_PORT=4997 npx playwright test --list) >"$TMP/ds.txt" 2>&1 || hong "E3: không liệt kê được bài của commit đã đo"
  THEM=(--list "$TMP/ds.txt")
  that "E3: bốn lượt" tap --dir "$SO_DO" "${THEM[@]}"
  pha "xoá một dòng bài" "lệch tổng kết" tap log DIR 2 xoa
  pha "bớt một bài và sửa tổng kết" "thiếu so với danh sách của commit: [1440]" tap log DIR 2 xoa-sua
  pha "đổi một bài xanh thành bỏ qua" "đổi kết quả xanh → bỏ qua: [1440]" tap log DIR 3 bo-qua
  pha "bớt cùng một bài ở cả bốn lượt" "thiếu so với danh sách của commit: [1440]" tap log DIR all xoa-sua
}

e4() {
  local d
  THEM=(--base "$BASE")
  that "E4: bốn phiếu" gio --dir "$SO_DO" "${THEM[@]}"
  pha "một lượt 1441 giây" "vượt 24 phút" gio phieu DIR 2 giay 1441
  pha "tải 9 trước khi chạy" "máy không yên" gio phieu DIR 1 tai_truoc 9
  pha "phiếu của suite.ts khác" "phiếu của bản khác" gio phieu DIR 3 suite '"0000000000000000000000000000000000000000"'
  pha "cây bẩn" "cây không sạch" gio phieu DIR 1 cay_ban '["tests/e2e/grid.spec.ts"]'
  so_do_nhap d
  rm "$(ls "$d"/luot-*.json | sort -V | tail -1)"
  luu "$d"
  do_do "thiếu một phiếu" "thiếu lượt" node "$RANG/doc-luot.mjs" gio --dir "$d" "${THEM[@]}"
  so_do_nhap d
  sed '1d' "$d/so-luot.jsonl" >"$TMP/so" && cp "$TMP/so" "$d/so-luot.jsonl"
  luu "$d"
  do_do "xoá một dòng của sổ lượt" "sổ lượt bị sửa" node "$RANG/doc-luot.mjs" gio --dir "$d" "${THEM[@]}"
  pha "băm cây khác" "phiếu của bản khác: băm cây" gio phieu DIR 3 cay '"0000000000000000000000000000000000000000"'
  pha "phiếu sửa số giây sau khi đo" "phiếu và sổ lệch nhau ở giay" gio phieu DIR 2 giay 1300
  # A failed series, then a new one of the same code: the later, better numbers must not stand in for it.
  so_do_nhap d
  node -e '
    const fs = require("fs"), f = process.argv[1], l = fs.readFileSync(f, "utf8").trim().split("\n").map((x) => JSON.parse(x));
    const mo = l.find((x) => x.k === "mo" && x.ban === "moi");
    const cu = [{ ...mo, loat: 0, stt: 900 }, { k: "ket", stt: 900, ma: 0, giay: 1500 }];
    fs.writeFileSync(f, [...cu, ...l].map((x) => JSON.stringify(x)).join("\n") + "\n");
  ' "$d/so-luot.jsonl"
  luu "$d"
  do_do "đo lại sau một loạt vượt giờ" "đo lại cùng một bản" node "$RANG/doc-luot.mjs" gio --dir "$d" "${THEM[@]}"
}

e5() {
  THEM=()
  that "E5: bài hãm CPU" cham --dir "$SO_DO"
  pha "một bài hãm CPU đỏ" "bài đỏ: [1440]" cham log DIR 2 do
  pha "một bài chạy lại" "có thử lại" cham log DIR 1 retry
}

e6() {
  local C
  new_copy C "$AT"
  if [ "$AT" = HEAD ]; then node "$RANG/kiem-diff.mjs" --base "$BASE" || hong "E6: cây thật ngoài phép"
  else node "$RANG/kiem-diff.mjs" --base "$BASE" --root "$C" || hong "E6: lần gộp ngoài phép"; fi
  soi() { node "$RANG/kiem-diff.mjs" --base "$BASE" --root "$C"; }
  lanh() { git -C "$C" checkout -q -- .; }
  soi >/dev/null || hong "E6: bản sao lành ngoài phép"
  sua "$C/$SUITE" $'test.describe("vung hieu-chuan", () => {\n    test.describe.configure({ timeout: 90_000,' $'test.describe("vung hieu-chuan", () => {\n    test.describe.configure({ timeout: 120_000,'
  do_do "hạn giờ 120 giây" "dòng ngoài phép: + test.describe.configure({ timeout: 120_000" soi; lanh
  sua "$C/$SUITE" "const SLOW_RATE = 4;" "const SLOW_RATE = 2;"
  do_do "mức hãm còn 2" "mức hãm không còn là 4" soi; lanh
  sua "$C/playwright.config.ts" '  testDir: "tests/e2e",' $'  testDir: "tests/e2e",\n  retries: 1,'
  do_do "thêm thử lại vào cấu hình" "playwright.config.ts: tệp ngoài danh sách" soi; lanh
  # The signed-in run: the same tests in the same groups with this suite.ts and with main's. Listing opens no database.
  nhom() { (cd "$C" && E2E_DB_PORT=4996 DB_LANE=k DB_PORT=5999 NHOM_OUT="$1" npx playwright test -c playwright.db.config.ts tests/e2e-db/screens.spec.ts --list --reporter="$ROOT/$RANG/nhom.mjs") >"$1.log" 2>&1; }
  so() { cmp -s "$TMP/db-cu" "$TMP/db-moi" || { echo "lượt có đăng nhập đổi nhóm: $(diff "$TMP/db-cu" "$TMP/db-moi" | grep -c '^>') bài"; return 1; }; }
  nhom "$TMP/db-moi" || hong "E6: không liệt kê được lượt có đăng nhập"
  git show "$BASE:$SUITE" >"$C/$SUITE"
  nhom "$TMP/db-cu" || hong "E6: không liệt kê được lượt có đăng nhập trên bản của main"; lanh
  if so && [ "$(grep -c '' "$TMP/db-moi")" -gt 900 ]; then echo "lượt có đăng nhập: $(grep -c '' "$TMP/db-moi") bài, cùng tập bài và cùng nhóm"; else hong "E6: lượt có đăng nhập"; fi
  sua "$C/$SUITE" '  if (mode === "co-phien") {' $'  if (mode === "co-phien") {\n    test.describe.configure({ mode: "parallel" });'
  nhom "$TMP/db-moi"
  do_do "song song cả lượt có đăng nhập" "lượt có đăng nhập đổi nhóm" so; lanh
}

case "${1:-}" in
  E1 | E2 | E3 | E4 | E5 | E6) "$(tr E e <<<"$1")" ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6>" >&2; exit 2 ;;
esac
[ $fail -eq 0 ] && echo "$1: đạt" || echo "$1: KHÔNG đạt"
exit $fail
