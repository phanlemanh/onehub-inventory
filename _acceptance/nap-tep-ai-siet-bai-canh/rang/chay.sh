#!/usr/bin/env bash
# The grading bench of nap-tep-ai-siet-bai-canh (row NT-K2), one branch per eval of evals.yaml (plan Task 9). Run from
# anywhere: bash _acceptance/nap-tep-ai-siet-bai-canh/rang/chay.sh <E1…E9|E9-ro-ri|E9-cach-ly|E7-ghi-goc>
#
# Each branch runs the real check on the tree as it is, then every break its eval names on a throwaway copy of the tree
# (`git worktree add --detach` under .acceptance-runs/, node_modules cloned, removed on every way out): the repository's
# own tree is never edited. A break counts only when its run exits non-zero and prints the pinned message; otherwise the
# bench prints what the run said and the branch exits 1.
#
# No real AI call: ANTHROPIC_API_KEY is empty for every command. The database branches (E7, E8, E9) run on this lane's
# Postgres, DB_LANE/DB_PORT, default lane C (c/5581) when the caller sets neither — the grading round calls the bench
# without them (precedent: the bench of siet-bai-kiem-hai-phan-tu, ledger d-20261218T115807Z-16). One database run at a
# time (lock as the bench of nap-tep-ai-gioi-han-goi). E7 and the base-tree runs are heavy: second machine only.
#
# E7-ghi-goc (not an eval): takes E7's snapshot on a tree at the branch base and writes rang/hoan-tac-goc.json.
# Exit: 0 when every run of the branch gave what its eval expects, 1 otherwise, 2 for a wrong argument.
set -uo pipefail
cd "$(dirname "$0")/../../.."
ROOT=$PWD
# Empty key: no command of the bench may reach the real API.
# No colour codes: on the helper machines vitest colours even a piped run, and the count checks below read plain lines.
export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
# The record, its bench folder and the folder of its tree copies.
SLUG=nap-tep-ai-siet-bai-canh
RANG=_acceptance/$SLUG/rang
HOME_RUNS=.acceptance-runs/$SLUG
# The branch base every «before» copy and every base-tree run comes from (plan, Global Constraints).
BASE=9e3f87bca
SUA=(node "$ROOT/$RANG/sua.mjs")
HEAD_SHA=$(git rev-parse HEAD)
VT=(npx vitest run --coverage.enabled=false --silent=false)
VTDB=(npx vitest run -c vitest.db.config.ts --silent=false)
fail=0

# ---- Tree copies -----------------------------------------------------------------------------------------------------
COPIES=()
release_lock() { if [ "$(cat "$HOME_RUNS/db.lock/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$HOME_RUNS/db.lock"; fi; }
clean_up() {
  for c in "${COPIES[@]+"${COPIES[@]}"}"; do git -C "$ROOT" worktree remove --force "$c" >/dev/null 2>&1 || true; done
  release_lock
}
trap clean_up EXIT
trap 'exit 130' INT TERM

# new_copy <var> <sha|HEAD>: sets <var> to the path of a new copy at that commit, with node_modules cloned (Turbopack
# and tsx do not follow a link; precedent _acceptance/bang-quyen-va-nhat-ky/rang/chay.sh), or stops the branch.
new_copy() {
  local sha dir
  mkdir -p "$HOME_RUNS"
  dir="$ROOT/$HOME_RUNS/cay-$$-${#COPIES[@]}"
  if ! sha=$(git rev-parse --verify -q "$2^{commit}") || ! git worktree add -q --detach "$dir" "$sha" >/dev/null; then
    echo "KHÔNG đạt: không dựng được bản sao cây ở $2"; exit 1
  fi
  COPIES+=("$dir")
  if [ "$(uname)" = Darwin ]; then cp -cR node_modules "$dir/node_modules"; else cp -a --reflink=auto node_modules "$dir/node_modules"; fi ||
    { echo "KHÔNG đạt: không chép được node_modules vào bản sao"; exit 1; }
  printf -v "$1" '%s' "$dir"
  echo "bản sao cây: ${sha:0:9} ở ${dir#"$ROOT"/}"
}
# phuc <copy>: puts the copy back to its commit, index included (ignored files such as node_modules stay).
phuc() { git -C "$1" reset -q --hard && git -C "$1" clean -fdq; }

# ---- Runs ------------------------------------------------------------------------------------------------------------
# Lines worth keeping from a run: the counts the tests print, the red messages, the totals.
gist() {
  grep -E "^\[E[0-9]\]|^ *\[E[0-9]\]|Test Files|^ +Tests |(FAIL|×|✗) |AssertionError|error TS|leak:|differs|survived|missing|without a source|not read|misread|masked a header|outside paths|not found|rule missing|answered wrong|took [0-9]|ratio [0-9]|company B changed|cach-ly:|reads the rule|opened in a cell|ca phá|\"TL\"" <<<"$1" |
    head -"${2:-40}"
}
# that <label> <command…>: a real run on the repository's tree; it must exit 0.
that() {
  local label=$1 out code; shift
  out=$("$@" 2>&1); code=$?
  gist "$out" 60
  if [ $code -eq 0 ]; then echo "xanh: $label"; else echo "$out" | tail -40; echo "KHÔNG đạt: $label đỏ (mã $code)"; fail=1; fi
}
# in_copy <copy> <command…>: runs the command inside the copy.
in_copy() { (cd "$1" && shift && "$@"); }
# pha <name> <copy> <pinned ERE> <edit command…> -- <run command…>: applies the edit to the copy, runs, puts the copy
# back. Passes only when the run exits non-zero and its output matches the pinned message.
pha() {
  local name=$1 dir=$2 want=$3 edit=() out code; shift 3
  while [ $# -gt 0 ] && [ "$1" != "--" ]; do edit+=("$1"); shift; done
  shift
  if ! (cd "$dir" && "${edit[@]}"); then echo "KHÔNG đạt: ca phá không đặt được: $name"; fail=1; phuc "$dir"; return; fi
  out=$(cd "$dir" && "$@" 2>&1); code=$?
  phuc "$dir"
  if [ $code -ne 0 ] && grep -qE -- "$want" <<<"$out"; then
    echo "ca phá đỏ đúng lời: $name — $(grep -oE -- "$want.*" <<<"$out" | head -1 | cut -c1-220)"
  else
    echo "---- lời nhận được ($name, mã $code):"; gist "$out" 30
    if [ $code -eq 0 ]; then echo "KHÔNG đạt: ca phá xanh: $name — phép đo không phân biệt"
    else echo "KHÔNG đạt: ca phá đỏ mà không có lời ghim «$want»: $name"; fi
    fail=1
  fi
}
# green_on <name> <copy> <edit command…> -- <run command…>: the same, but the run must exit 0 (a check that stays green
# by mistake on the base, printed as such).
green_on() {
  local name=$1 dir=$2 edit=() out code; shift 2
  while [ $# -gt 0 ] && [ "$1" != "--" ]; do edit+=("$1"); shift; done
  shift
  if ! (cd "$dir" && "${edit[@]}"); then echo "KHÔNG đạt: không đặt được: $name"; fail=1; phuc "$dir"; return; fi
  out=$(cd "$dir" && "$@" 2>&1); code=$?
  phuc "$dir"
  gist "$out" 10
  if [ $code -eq 0 ]; then echo "bài cũ xanh oan: $name"; else echo "KHÔNG đạt: $name — bài cũ đỏ (mã $code), không xanh oan"; fail=1; fi
}
# from_head <copy> <file…>: puts the files as HEAD has them into a copy (the bench's own copy at the branch base).
from_head() { local dir=$1; shift; git -C "$dir" checkout -q "$HEAD_SHA" -- "$@"; }
# put <copy> <file>: the working tree's file into a copy (the E7 snapshot may be newer than HEAD).
put() { mkdir -p "$1/$(dirname "$2")" && cp "$ROOT/$2" "$1/$2"; }

# ---- Database --------------------------------------------------------------------------------------------------------
db_lock() {
  mkdir -p "$HOME_RUNS"
  until mkdir "$HOME_RUNS/db.lock" 2>/dev/null; do
    if [ -f "$HOME_RUNS/db.lock/pid" ] && ! kill -0 "$(cat "$HOME_RUNS/db.lock/pid" 2>/dev/null)" 2>/dev/null; then
      rm -rf "$HOME_RUNS/db.lock"
    fi
    sleep 2
  done
  echo $$ >"$HOME_RUNS/db.lock/pid"
  if command -v docker >/dev/null 2>&1 && ! docker ps --format '{{.Names}}' | grep -qx "onehub-inventory-db-$DB_LANE"; then
    echo "KHÔNG đạt: không thấy Postgres của dãy $DB_LANE (onehub-inventory-db-$DB_LANE): make db-up DB_LANE=$DB_LANE DB_PORT=$DB_PORT"
    exit 1
  fi
  echo "Postgres của dãy: DB_LANE=$DB_LANE DB_PORT=$DB_PORT"
}

# ---- Evals -----------------------------------------------------------------------------------------------------------
REDACT=src/modules/imports/redact.ts
KNOWN=src/modules/imports/known-words.ts
DEXUAT=tests/nap-tep-ai-de-xuat.test.ts
SIET=tests/nap-tep-ai-siet-bai.test.ts
CHOQUA=tests/nap-tep-ai-cho-qua.test.ts
RORI=tests/nap-tep-ai-ro-ri.test.ts
UNDO=tests/db/hoan-tac-lan-nhap-lon.db.test.ts
SNAP=$RANG/hoan-tac-goc.json
STORE=src/modules/imports/store.ts
NOT_EXISTS=$'\n          and not exists (select from listing_pending_units x where x.pending_unit_id = p.id)'
BY_ID='where p.id = any($1::uuid[]) and p.retired_at is null'
BY_RAW_CODE='where p.raw_code in (select y.raw_code from company_pending_units y where y.id = any($1::uuid[])) and p.retired_at is null'
# E9's totals, pinned: the leak suite keeps its eight cases (only its (c) reader changed under AC-5), and the isolation
# suite its 81 (63 SQL, 14 command, 4 login cases on the branch of row ZL-1 merged with main fc61af88, 2026-12-23: the
# last line of a real run; the cases added since 70 are named in sua-sau-ky.md).
RORI_TESTS=8
CACH_LY_CA=81

e1() {
  that "E1 thật: de-xuat (16 họ × 3 cách gõ × mọi kính ngữ) và siet-bai" "${VT[@]}" "$DEXUAT" "$SIET"
  local C; new_copy C HEAD
  pha "bỏ «Phạm» khỏi VIET_SURNAMES" "$C" "surname missing from the rule: Phạm" \
    "${SUA[@]}" "$REDACT" $'  "Phạm",\n  "Hoàng",' '  "Hoàng",' -- "${VT[@]}" "$DEXUAT" -t "sixteen surnames"
  pha "luật trả «[Tên] Mẫu», giữ một từ của tên" "$C" "original word survived" \
    "${SUA[@]}" "$REDACT" '.replace(FROM_SURNAME, REDACT_MARKS.name)' \
    '.replace(FROM_SURNAME, (m: string) => `${REDACT_MARKS.name} ${m.split(/\s+/).pop()}`)' \
    -- "${VT[@]}" "$DEXUAT" -t "sixteen surnames"
}

e2() {
  that "E2 thật: siet-bai AC-2 (dấu ngăn ở mọi khe, giá trị chữ số từ bộ máy)" "${VT[@]}" "$SIET" -t "AC-2"
  local C B; new_copy C HEAD
  pha "bỏ dấu «/» khỏi NUMBER_GAP" "$C" 'gap not read: \\?"/\\?" at slot [12] of (phone|account)' \
    "${SUA[@]}" "$REDACT" 'export const NUMBER_GAP = "[^\\p{L}0-9]";' 'export const NUMBER_GAP = "[^\\p{L}0-9/]";' \
    -- "${VT[@]}" "$SIET" -t "AC-2 gaps"
  # ❶ and ❷ trade values: one digit of the table is wrong, and every count of the base's own test stays the same.
  local skew=(src/modules/imports/unicode-numerals.ts '  [0x2776, 0x277f, 1],'
    $'  [0x2776, 0x2776, 2],\n  [0x2777, 0x2777, 1],\n  [0x2778, 0x277f, 3],')
  pha "lệch chữ số ❶ (U+2776, đổi giá trị với ❷) trong bảng của luật" "$C" "numeral misread: U\+2776 ❶" \
    "${SUA[@]}" "${skew[@]}" -- "${VT[@]}" "$SIET" -t "AC-2 gaps"
  new_copy B "$BASE"
  green_on "bài cũ ở $BASE, cùng bản lệch ❶, khối redaction của de-xuat" "$B" \
    "${SUA[@]}" "${skew[@]}" -- "${VT[@]}" "$DEXUAT" -t "redaction"
}

e3() {
  that "E3 thật: cho-qua (tên cột dựng từ lời gọi thật, bản chép trước khi sửa)" "${VT[@]}" "$CHOQUA"
  that "E3 thật: siet-bai AC-3" "${VT[@]}" "$SIET" -t "AC-3"
  local C B out code; new_copy B "$BASE"
  # The copy «before the fix», made again from the base on the copy and held to the committed one, case by case.
  put "$B" "$RANG/ban-chep-truoc.ts"
  out=$(cd "$B" && npx tsx "$RANG/ban-chep-truoc.ts" tests/fixtures/nhap-excel 2>&1); code=$?
  gist "$out" 5
  if [ $code -ne 0 ]; then echo "$out" | tail -20; echo "KHÔNG đạt: không dựng lại được bản chép ở $BASE"; fail=1
  else
    out=$(node "$RANG/so-ban-chep.mjs" tests/fixtures/nhap-excel "$B/tests/fixtures/nhap-excel" "$BASE" 2>&1); code=$?
    echo "$out"
    if [ $code -eq 0 ]; then echo "đạt: bản chép đã commit giống từng ca bản dựng lại ở $BASE"
    else echo "KHÔNG đạt: bản chép đã commit khác bản dựng lại ở $BASE"; fail=1; fi
  fi
  phuc "$B"
  # The new tests on the code of the branch base: «Ghi chú / Note» was masked there.
  pha "bài mới trên mã ở $BASE" "$B" "masked a header word: evals/nap-tep-ai/d-08.csv «Ghi chú / Note» → «Ghi chú / \[Tên\]»" \
    from_head "$B" "$CHOQUA" tests/support/siet-bai.ts tests/fixtures/nhap-excel/ten-nguoi-truoc-sua.json \
    tests/fixtures/nhap-excel/ten-nguoi-truoc-sua-khong-dau.json \
    -- "${VT[@]}" "$CHOQUA" -t "every column name the fixtures send goes out as typed"
  new_copy C HEAD
  pha "che thêm từ «Note» (bỏ «note» khỏi HEADER_PLAIN_WORDS)" "$C" "masked a header word: [^ ]+ «Ghi chú / Note» → «Ghi chú / \[Tên\]»" \
    "${SUA[@]}" "$KNOWN" 'HEADER_PLAIN_WORDS: readonly string[] = ["note", ' 'HEADER_PLAIN_WORDS: readonly string[] = [' \
    -- "${VT[@]}" "$CHOQUA" -t "every column name the fixtures send goes out as typed"
  pha "ngoại lệ kính ngữ chạy cả ở ô (redactCell)" "$C" "(cell differs|name opened in a cell): «chú Nam»" \
    "${SUA[@]}" "$REDACT" $'export function redactCell(raw: string): string {\n  return redactText(raw);' \
    $'export function redactCell(raw: string): string {\n  return redactText(raw, { plainAfterHonorific: () => true });' \
    -- "${VT[@]}" "$CHOQUA" -t "masks every name the base masked|masks a name that is also a word of the header dictionaries"
}

e4() {
  that "E4 thật: de-xuat «columns sent» (bảng 20 kết cục)" "${VT[@]}" "$DEXUAT" -t "columns sent"
  that "E4 thật: make typecheck" make typecheck
  local C; new_copy C HEAD
  pha "columnsToAsk gửi cả same-target" "$C" "outcome answered wrong: same-target" \
    "${SUA[@]}" src/modules/imports/suggestion.ts $'  "value-tie",\n  "header-hint",' $'  "same-target",\n  "value-tie",\n  "header-hint",' \
    -- "${VT[@]}" "$DEXUAT" -t "columns sent"
  pha "xoá dòng field-refused của ANSWER" "$C" "error TS[0-9]+: .*field-refused" \
    "${SUA[@]}" "$DEXUAT" $'    "field-refused": "kept",\n' '' -- node tools/typecheck_own.mjs
}

e5() {
  that "E5 thật: cho-qua «words come from»" "${VT[@]}" "$CHOQUA" -t "words come from"
  that "E5 thật: bộ dò rò (bộ đọc (c) không đọc NUMBER_FIELD_WORDS)" "${VT[@]}" "$RORI"
  that "E5 thật: siet-bai AC-5" "${VT[@]}" "$SIET" -t "AC-5"
  # The test prints the three lists it checks one by one; the value phrases of WORD_GROUPS are counted here.
  npx tsx -e 'import { WORD_GROUPS as g } from "./src/modules/imports/known-words";
    console.log(`[E5] WORD_GROUPS: ${g.length} nhóm, ${g.reduce((n, x) => n + x.phrases.length, 0)} từ`);' || fail=1
  local C; new_copy C HEAD
  pha "thêm «Hoa» vào NUMBER_FIELD_WORDS" "$C" "word without a source: Hoa" \
    "${SUA[@]}" "$KNOWN" '"list price", "close price"],' '"list price", "close price", "Hoa"],' \
    -- "${VT[@]}" "$CHOQUA" -t "words come from"
  pha "bộ đọc rò rỉ lấy lại NUMBER_FIELD_WORDS" "$C" "leak reader reads the rule: NUMBER_FIELD_WORDS" \
    "${SUA[@]}" "$RORI" 'import { WORD_GROUPS } from "@/modules/imports/known-words";' \
    'import { NUMBER_FIELD_WORDS, WORD_GROUPS } from "@/modules/imports/known-words";' \
    -- "${VT[@]}" "$SIET" -t "AC-5 where"
}

e6() {
  that "E6 thật: make ontology" make ontology
  that "E6 thật: siet-bai AC-6 (hai luật trong ImportRun.yaml)" "${VT[@]}" "$SIET" -t "AC-6"
  local C Y=ontology/entities/ImportRun.yaml; new_copy C HEAD
  pha "implemented_in trỏ tệp không có" "$C" "implemented_in not found: ai-send-allow-list src/modules/imports/nowhere.ts" \
    "${SUA[@]}" "$Y" '    implemented_in: src/modules/imports/send-rule.ts' '    implemented_in: src/modules/imports/nowhere.ts' \
    -- "${VT[@]}" "$SIET" -t "AC-6 the send rules"
  pha "bỏ luật named-number-column-measure" "$C" "rule missing: named-number-column-measure" \
    "${SUA[@]}" --xoa-khoi "$Y" '  - id: named-number-column-measure' '      - src/modules/imports/guess.ts#measureNamed' \
    -- "${VT[@]}" "$SIET" -t "AC-6 the send rules"
}

# e7_snapshot_and <copy> <old> <new>: the working tree's snapshot into the copy, and one change of undoImport.
e7_snapshot_and() { put "$1" "$SNAP" && "${SUA[@]}" "$STORE" "$2" "$3"; }

e7() {
  if [ ! -f "$SNAP" ]; then
    echo "KHÔNG đạt: thiếu bản chụp gốc $SNAP — chạy «bash $RANG/chay.sh E7-ghi-goc» trên máy phụ rồi commit tệp ấy"
    exit 1
  fi
  if ! grep -qE "\"commit\": \"$BASE" "$SNAP"; then echo "KHÔNG đạt: bản chụp $SNAP không lấy ở $BASE"; exit 1; fi
  db_lock
  that "E7 thật: hoàn tác 400/800/1.600 căn ×3, bản chụp, hai công ty dưới luật hàng ép buộc" "${VTDB[@]}" "$UNDO"
  that "E7 ca phá thế giới nới luật hàng, mã đúng: xanh (mã thoát 0)" "${VTDB[@]}" "$UNDO" -t "break world"
  local C B; new_copy C HEAD
  pha "khớp căn chờ theo raw_code, bỏ giới hạn công ty (thế giới nới luật hàng)" "$C" "company B changed: " \
    e7_snapshot_and "$C" "$BY_ID" "$BY_RAW_CODE" -- "${VTDB[@]}" "$UNDO" -t "break world"
  pha "bỏ điều kiện «còn tin khác»" "$C" "undo differs: " \
    e7_snapshot_and "$C" "$NOT_EXISTS" "" -- "${VTDB[@]}" "$UNDO" -t "snapshot: undoes a small import"
  new_copy B "$BASE"
  pha "bài E7 trên mã ở $BASE (vượt ngưỡng hay tỉ số)" "$B" "undo of 1600 took [0-9.]+ s|ratio [0-9.]+ over 6" \
    from_head "$B" "$UNDO" -- "${VTDB[@]}" "$UNDO" -t "undoes 400, 800 and 1,600"
}

e7_ghi_goc() {
  db_lock
  local B; new_copy B "$BASE"
  from_head "$B" "$UNDO"
  if (cd "$B" && HOAN_TAC_GHI="$ROOT/$SNAP" "${VTDB[@]}" "$UNDO" -t "snapshot:"); then
    echo "đã ghi $SNAP ở $(git -C "$B" rev-parse --short=9 HEAD)"
  else echo "KHÔNG đạt: không ghi được bản chụp ở $BASE"; fail=1; fi
}

e8() {
  db_lock
  that "E8 thật: bảng vai (a) qua /api/v1/imports/suggest" "${VTDB[@]}" tests/db/nap-tep-ai-de-xuat.db.test.ts -t "\(a\)"
  that "E8 thật: siet-bai AC-8 (tệp quyền dựng từ mã, trong paths của E8)" "${VT[@]}" "$SIET" -t "AC-8"
  local C; new_copy C HEAD
  pha "bỏ glob db/migrations/** khỏi paths của E8" "$C" "permission file outside paths: db/migrations/" \
    "${SUA[@]}" "_acceptance/$SLUG/evals.yaml" '"src/app/api/v1/imports/**", "src/modules/identity/**", "ontology/actions.yaml", "ontology/roles.yaml", "db/migrations/**",' \
    '"src/app/api/v1/imports/**", "src/modules/identity/**", "ontology/actions.yaml", "ontology/roles.yaml",' \
    -- "${VT[@]}" "$SIET" -t "holds every permission file"
  pha "Trưởng nhóm bị từ chối trong bảng" "$C" '"TL",' \
    "${SUA[@]}" tests/db/nap-tep-ai-de-xuat.db.test.ts 'for (const who of ["LA", "TL"] as const) {' 'for (const who of ["LA"] as const) {' \
    'for (const who of ["BA", "CA"] as const) {' 'for (const who of ["TL", "BA", "CA"] as const) {' \
    -- "${VTDB[@]}" tests/db/nap-tep-ai-de-xuat.db.test.ts -t "\(a\)"
}

e9_ro_ri() {
  local out code
  out=$("${VT[@]}" "$RORI" 2>&1); code=$?
  gist "$out" 20
  if [ $code -eq 0 ] && grep -qE "^ +Tests +$RORI_TESTS passed \($RORI_TESTS\)" <<<"$out"; then
    echo "đạt: bộ dò rò mã thoát 0, $RORI_TESTS ca"
  else echo "KHÔNG đạt: bộ dò rò mã $code, không đủ «Tests $RORI_TESTS passed ($RORI_TESTS)»"; fail=1; fi
  local C; new_copy C HEAD
  pha "gieo tên «Mẫu» vào chuỗi gửi đi (tên cột)" "$C" "leak: [^ ]+ Mẫu" \
    "${SUA[@]}" src/modules/imports/suggest.ts '      header: headerToSend(c.header),' '      header: `${headerToSend(c.header)} Mẫu`,' \
    -- "${VT[@]}" "$RORI"
}

e9_cach_ly() {
  local out code n
  n=$(bash -c 'eval "$(sed -n "/^CA_SQL=(/,/^)/p;/^CA_LENH=(/,/^)/p;/^CA_DANG_NHAP=(/,/^)/p" db/scripts/cach-ly.sh)" &&
    echo $(( ${#CA_SQL[@]} + ${#CA_LENH[@]} + ${#CA_DANG_NHAP[@]} ))')
  if [ "$n" != "$CACH_LY_CA" ]; then echo "KHÔNG đạt: bộ cách ly kể $n ca, bàn ghim $CACH_LY_CA"; fail=1; fi
  db_lock
  out=$(bash db/scripts/cach-ly.sh 2>&1); code=$?
  grep -E "^HỎNG|^cach-ly:" <<<"$out" | head -20
  if [ $code -eq 0 ] && grep -qxF "cach-ly: $CACH_LY_CA ca đạt, vai quy_hang_app, nối bằng quy_hang_login" <<<"$out"; then
    echo "đạt: bộ cách ly mã thoát 0, $CACH_LY_CA ca"
  else echo "KHÔNG đạt: bộ cách ly mã $code, dòng tổng không phải $CACH_LY_CA ca đạt"; fail=1; fi
}

case "${1:-}" in
  E1) e1 ;;
  E2) e2 ;;
  E3) e3 ;;
  E4) e4 ;;
  E5) e5 ;;
  E6) e6 ;;
  E7) e7 ;;
  E7-ghi-goc) e7_ghi_goc ;;
  E8) e8 ;;
  E9) e9_ro_ri; e9_cach_ly ;;
  E9-ro-ri) e9_ro_ri ;;
  E9-cach-ly) e9_cach_ly ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E9-ro-ri|E9-cach-ly|E7-ghi-goc>" >&2; exit 2 ;;
esac
[ $fail -eq 0 ] && echo "$1: đạt" || echo "$1: KHÔNG đạt"
exit $fail
