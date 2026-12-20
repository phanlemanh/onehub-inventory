#!/usr/bin/env bash
# The grading bench of bang-hang-keo-gian-cot (row BH-5), one step per eval. Run from anywhere in the repository:
#   bash _acceptance/bang-hang-keo-gian-cot/rang/chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E9-do|E12|anh>
# Every check has its red twin in the same test (the page broken, or a reading fed by hand, with the pinned message), so
# a green run of a step ran its red directions too. E9's comparisons are broken on copies outside the tree, in the
# same step. E7 measures main's widths first, on a checkout of main inside .acceptance-runs, with the same browser on the
# same machine. No step writes into the record but `anh`. Exit: 0 when every run gave what the eval expects, else 1.
set -uo pipefail
cd "$(dirname "$0")/../../.."
ROOT=$PWD
SLUG=bang-hang-keo-gian-cot
SPEC=tests/e2e/$SLUG.spec.ts
RUNS=.acceptance-runs/$SLUG
# The main this row is measured against, pinned: the tip of main the row last took in. Taking main in again moves this
# line in that same commit, by hand. A base worked out at run time would become the row's own tip once merged.
# 2026-12-20: the tip of row DT-5a (#381), which holds main 8b421ff0. That row widens the project column, and this row
# merges after it, so these are the widths main has by then.
MAIN="${BH5_MAIN_SHA:-5a9fa75567dde2bdb7c440066429197d88076cf9}"
PW=(npx playwright test --project=1440 --retries=0 --reporter=line)
UNIT=(npx vitest run --coverage.enabled=false)
fail=0

# <label> <command…>: the command must pass, and must have run something (a grep that matches nothing is not a pass).
green() {
  local label=$1; shift
  local out; out=$("$@" 2>&1); local code=$?
  grep -v "^\[WebServer\]" <<<"$out" | grep -E "AC-|Error|line |edge |grid [0-9]|narrowest|main [^ ].*, [0-9]+|tables that|passed|failed|skipped|×|Test Files|Tests " | tail -60
  if [ $code -eq 0 ] && grep -qE "[0-9]+ passed" <<<"$out"; then echo "đạt: $label"
  else echo "KHÔNG đạt: $label (mã $code)"; fail=1; fi
}
# <label> <pinned message> <output>: the broken run must print the pinned message.
red() {
  if grep -qF -- "$2" <<<"$3"; then echo "đạt: $1 đỏ với «$2»"; else echo "KHÔNG đạt: $1 không ra «$2»"; fail=1; fi
}

# ── E7: main's own widths ────────────────────────────────────────────────────────────────────────────────────────────
# Two checkouts inside .acceptance-runs, main and this tree, each with this row's spec and the measuring page beside it:
# five of the eight tables open with a signed-in session only, so a page draws them by their own component
# (trang-do-bang.tsx.txt). The spec reads header cells only, so it runs on main as well.
do_bang() { # <checkout>
  mkdir -p "$1/src/app/(app)/proto/do-bang" &&
    cp "_acceptance/$SLUG/rang/trang-do-bang.tsx.txt" "$1/src/app/(app)/proto/do-bang/page.tsx"
}
modules() { [ -d "$1/node_modules" ] || cp -Rc node_modules "$1/node_modules" 2>/dev/null || cp -R node_modules "$1/node_modules"; }
main_widths() {
  local dir=$ROOT/$RUNS/main-$MAIN out=$ROOT/$RUNS/be-rong-main.json
  if [ ! -f "$dir/package.json" ]; then
    mkdir -p "$dir" && git archive "$MAIN" | tar -x -C "$dir" || { echo "cannot read main at $MAIN"; return 1; }
  fi
  modules "$dir" && do_bang "$dir" || return 1
  cp "$SPEC" "$dir/$SPEC"
  cp src/components/candidate/grid-copy.ts "$dir/src/components/candidate/grid-copy.ts"
  rm -f "$out"
  (cd "$dir" && BH5_GHI=$out "${PW[@]}" "$SPEC" --grep "untouched: with nothing dragged" 2>&1 | grep -E "passed|failed|Error" )
  [ -s "$out" ] || { echo "no widths read on main $MAIN"; return 1; }
  echo "main $MAIN đo xong: $out"
}
# This tree as it stands, the parts not committed too, copied anew for every run.
now_tree() {
  NOW=$ROOT/$RUNS/ban-nay
  mkdir -p "$NOW" && find "$NOW" -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -r {} + &&
    git ls-files -co --exclude-standard | grep -v '^"*_acceptance/' | while IFS= read -r f; do [ -f "$f" ] && printf '%s\n' "$f"; done |
    tar -cf - -T - | tar -xf - -C "$NOW" && modules "$NOW" && do_bang "$NOW"
}

# ── E9: the ledger of behaviours, and the older tests as they stood ──────────────────────────────────────────────────
CLAUSES=(
  "Bảng khai tên thì người dùng kéo được"
  'max(độ dài nhãn, độ dài mẫu của kiểu) × 1ch'
  "kéo được mép phải đầu cột"
  "mũi tên đổi 16 px"
  "bấm đúp hay Enter ở mép trả cột ấy về mặc định"
  "«Trả bề rộng cột về mặc định»"
  "nhớ trên máy"
  "Cột đã kéo thì không lần kéo cột khác nào làm nó đổi"
  "Cột ghim bên phải dính lề phải khi các cột lấp đầy bảng nên mép kéo là mép trái"
  "Hẹp nhất là đủ ô lọc của cột, riêng cột đầu đủ cả nhãn và nút sắp xếp"
  "640 px"
  "35 %"
  "80 %"
  "Cột tự rộng hơn một mức thì không bị mức ấy làm hẹp đi"
)
# <text of behaviors.md>: names each clause the «Bề rộng cột» line misses, and a word that differs from the grid's.
ledger() {
  local row clause
  row=$(grep -F -- "- **Bề rộng cột:**" <<<"$1")
  [ -n "$row" ] || echo "behaviors.md: no line for the column widths"
  for clause in "${CLAUSES[@]}"; do
    grep -qF -- "$clause" <<<"$row" || echo "behaviors.md: column width misses $clause"
  done
  grep -qF 'resetWidths: "Trả bề rộng cột về mặc định"' src/components/candidate/grid-copy.ts ||
    echo "behaviors.md: column width misses the words of grid-copy.ts"
}

# Ten older tests, at least one of every signed record whose behaviour this row rewords.
OLD_UNIT=(
  tests/grid.test.tsx               # luoi-va-o-theo-kieu
  tests/inventory.test.tsx          # bang-hang-ban-doc
  tests/thue-phi-cot-an.test.tsx    # thue-phi
  tests/grid-sheet.test.tsx         # bang-hang-dung-tay-nhu-sheet
  tests/display-menu.test.tsx       # bang-hang-mot-dong-cong-cu
  tests/grid-saved-view.test.tsx    # luu-goc-nhin-cot-hai
)
OLD_E2E=(
  tests/e2e/screens/open-cell-truncate.spec.ts # bang-hang-ban-doc
  tests/e2e/screens/inventory-width.spec.ts    # thue-phi
  tests/e2e/sheet.spec.ts                      # bang-hang-dung-tay-nhu-sheet
  tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts # bang-hang-mot-dong-cong-cu
)
# Every line of code at main is read, not the ones a pattern calls a comparison: a pattern missed `expect.poll(` and the
# `.toBe(…)` a formatter puts on a line of its own (first grading round). Left out: blank lines, whole-line comments, and
# a line that only opens a function and gives no default, which compares nothing.
LEFT_OUT='^$|^//|^\*|^/\*|^(export )?(async )?function [A-Za-z]+\([^=]*\)[^=]*\{$'
# The one line allowed to change, agreed at the scope gate (AC-9): the walk through the Tab stops of sheet.spec pressed
# Tab at most 60 times, which was room enough for the toolbar, 14 headers and 14 filters. This row gives every column
# one more stop, its edge, so the walk is 60 presses and one per column shown (74 for 14 columns). The bound only stops
# a walk that never ends; the test now also asks for the edge of every column shown, the last one too, then the grid.
ALLOWED_FILE=tests/e2e/sheet.spec.ts
ALLOWED_WAS='for (let i = 0; i < 60; i += 1) {'
ALLOWED_NOW='const presses = 60 + (await columnEdges(page)).length;'
# A test left out compares nothing either. The one new line of this kind is in this row's own new test of sheet.spec.
LEAVES_OUT='\.(skip|only|fixme|todo)\b'
ALLOWED_SKIP='test.skip(isPhone(page), "a phone has no column edges");'

judging() { sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//' <<<"$1" | grep -vE "$LEFT_OUT"; }
# <lines> <lines>: those of the second the first does not have, counted as many times as they stand.
beyond() { awk 'NR==FNR { n[$0]++; next } n[$0] > 0 { n[$0]--; next } { print }' <(printf '%s\n' "$1") <(printf '%s\n' "$2"); }
# <file> <text at main> <text now>: every line of code of main still stands, as many times as it did.
kept_lines() {
  local file=$1 was now line
  was=$(judging "$2"); now=$(judging "$3")
  [ -n "$was" ] || { echo "no judging line read in $file at main"; return; }
  while IFS= read -r line; do
    [ -n "$line" ] || continue
    if [ "$file" = "$ALLOWED_FILE" ] && [ "$line" = "$ALLOWED_WAS" ] && grep -qF -- "$ALLOWED_NOW" <<<"$3"; then
      echo "allowed in $file: $line → $ALLOWED_NOW"; continue
    fi
    echo "assertion changed in $file: $line → $(grep -F -- "${line:0:24}" <<<"$now" | head -1)"
  done < <(beyond "$now" "$was")
  while IFS= read -r line; do
    [ -n "$line" ] || continue
    [ "$file" = "$ALLOWED_FILE" ] && [ "$line" = "$ALLOWED_SKIP" ] && continue
    echo "assertion changed in $file: a test is left out → $line"
  done < <(beyond "$was" "$now" | grep -E "$LEAVES_OUT")
}
old_at() { git show "$1:$2" 2>/dev/null || echo "cannot read $2 at $1"; }

e9() {
  local out f was all=0
  out=$(ledger "$(cat design/behaviors.md)")
  [ -z "$out" ] && echo "đạt: E9 (a) sổ hành vi đủ ${#CLAUSES[@]} vế" || { echo "$out"; fail=1; }
  for f in "${OLD_UNIT[@]}" "${OLD_E2E[@]}"; do
    was=$(old_at "$MAIN" "$f")
    if grep -q "^cannot read" <<<"$was"; then echo "$was"; fail=1; continue; fi
    out=$(kept_lines "$f" "$was" "$(cat "$f")")
    echo "$f: $(judging "$was" | grep -c .) dòng xét ở main${out:+; $out}"
    grep -qE "^(assertion changed|no judging)" <<<"$out" && fail=1
    all=$((all + $(grep -c "^allowed in" <<<"$out")))
  done
  [ "$all" = 1 ] && echo "đạt: E9 (c) đúng một dòng đổi, khai trước" || { echo "KHÔNG đạt: $all dòng đổi, khai một"; fail=1; }
  green "E9 (b) sáu bài đơn vị cũ" "${UNIT[@]}" "${OLD_UNIT[@]}"
  green "E9 (b) bốn bài trình duyệt cũ, và mép cột cuối rời thứ tự Tab" "${PW[@]}" "${OLD_E2E[@]}"
}
# The red directions of (a) and (c), on copies held in memory: nothing of the tree changes.
e9_do() {
  local src=tests/e2e/screens/inventory-width.spec.ts now
  red "E9 rút vế 35 %" "behaviors.md: column width misses 35 %" "$(ledger "$(sed 's/35 %//' design/behaviors.md)")"
  now=$(cat "$src")
  red "E9 nới một ngưỡng" "assertion changed in $src:" "$(kept_lines "$src" "$now" "$(sed 's/toBe(14)/toBe(20)/' <<<"$now")")"
  now=$(git show "$MAIN:$ALLOWED_FILE")
  red "E9 nới vòng Tab mà không đếm cột" "assertion changed in $ALLOWED_FILE:" \
    "$(kept_lines "$ALLOWED_FILE" "$now" "$(sed 's/i < 60;/i < 200;/' <<<"$now")")"
  # The shapes a pattern missed: a polled comparison, one on a line of its own, and a test that no longer runs.
  src=tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts; now=$(git show "$MAIN:$src")
  red "E9 nới một phép so hỏi lại nhiều lần" "assertion changed in $src: await expect.poll(" \
    "$(kept_lines "$src" "$now" "$(awk '!d && /^ *await expect\.poll\(.*\.toBe\(/ { sub(/\.toBe\(.*/, ".toBeDefined();"); d=1 } { print }' <<<"$now")")"
  red "E9 nới một phép so đứng riêng một dòng" "assertion changed in $src: .to" \
    "$(kept_lines "$src" "$now" "$(awk '!d && /^ *\.to[A-Z][A-Za-z]*\(/ { sub(/\.to.*/, ".toBeDefined();"); d=1 } { print }' <<<"$now")")"
  red "E9 bỏ qua một bài" "assertion changed in $src: a test is left out → test.skip(" \
    "$(kept_lines "$src" "$now" "$(printf '%s\n  test.skip(true);\n' "$now")")"
  [ -z "$(kept_lines "$src" "$now" "$now")" ] && echo "đạt: E9 tệp không đổi thì không kêu" || { echo "KHÔNG đạt: E9 kêu ở tệp không đổi"; fail=1; }
  red "E9 mốc sai" "cannot read $src at 0000000" "$(old_at 0000000 "$src")"
}

case "${1:-}" in
  E1)
    green "E1 đơn vị: bất biến trên tám nghìn dàn cột; chiều đỏ" "${UNIT[@]}" tests/column-resize-invariant.test.ts
    green "E1 đơn vị: chia bề rộng" "${UNIT[@]}" tests/column-resize.test.ts -t "column widths"
    green "E1 kéo bằng chuột, ngón tay, ít cột; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-1 · " ;;
  E2) green "E2 bàn phím; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-2 · " ;;
  E3) green "E3 trả một cột; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-3 · " ;;
  E4)
    green "E4 đơn vị: dòng của «Hiển thị»" "${UNIT[@]}" tests/display-menu.test.tsx
    green "E4 trả mọi cột bằng chuột và bàn phím; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-4 · " ;;
  E5)
    green "E5 đơn vị: chỗ nhớ" "${UNIT[@]}" tests/column-resize.test.ts -t "kept widths"
    green "E5 đơn vị: góc nhìn không mang bề rộng; chiều đỏ" "${UNIT[@]}" tests/column-resize-view.test.tsx
    green "E5 tải lại, thẻ mới, nơi, trạng thái, giá trị hỏng, chặn chỗ nhớ; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-5 · " ;;
  E6)
    green "E6 đơn vị: bất biến trên tám nghìn dàn cột; chiều đỏ" "${UNIT[@]}" tests/column-resize-invariant.test.ts
    green "E6 đơn vị: các mức" "${UNIT[@]}" tests/column-resize.test.ts -t "column widths"
    green "E6 tám ca, 640 px, hẹp nhất; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-6 · " ;;
  E7)
    if main_widths && now_tree; then
      echo "bảng kéo được ở bản này: $(grep -rl "resizeName=" src --include='*.tsx' | tr '\n' ' ')"
      cd "$NOW" || exit 1
      BH5_MAIN=$ROOT/$RUNS/be-rong-main.json green "E7 tám bảng bằng main từng cột, bảy bảng không có mép; điện thoại; chiều đỏ" \
        "${PW[@]}" "$SPEC" --grep "AC-7 · "
      cd "$ROOT" || exit 1
    else fail=1; fi
    green "E7 bài cũ inventory-width" "${PW[@]}" tests/e2e/screens/inventory-width.spec.ts ;;
  E8)
    green "E8 đơn vị: ô khoá nói lý do, ô bị cắt nói trọn chữ" "${UNIT[@]}" tests/column-resize-cell.test.tsx
    green "E8 tám việc, đầu cột thẳng ô, axe; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-8 · " ;;
  E9) e9; e9_do ;;
  E9-do) e9_do ;;
  E12) green "E12 hai bảng thử trên một trang; chiều đỏ" "${UNIT[@]}" tests/column-resize-shared.test.tsx ;;
  anh)
    mkdir -p "_acceptance/$SLUG/evidence/sau"
    BH5_ANH="_acceptance/$SLUG/evidence/sau" green "ảnh" "${PW[@]}" "$SPEC" --grep "^.*anh: "
    ls "_acceptance/$SLUG/evidence/sau/" ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E9-do|E12|anh>" >&2; exit 2 ;;
esac
exit $fail
