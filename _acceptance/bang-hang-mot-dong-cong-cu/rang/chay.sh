#!/usr/bin/env bash
# The grading bench of bang-hang-mot-dong-cong-cu (row BH-4), one step per eval. Run from anywhere in the repository:
#   bash _acceptance/bang-hang-mot-dong-cong-cu/rang/chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E12|E12-do>
# Every browser check of the row has its red twin in the same spec (a reading broken on the page or fed by hand, with
# the pinned message), so the green run of a step runs its red directions too. E7 needs this lane's Postgres
# (`make db-up DB_LANE=h DB_PORT=5597`); the others run on the sample company. E12-do breaks the sweep's three
# measures on copies outside the tree and writes the runs to rang/do/. Exit: 0 when every run gave what the eval
# expects, 1 otherwise.
set -uo pipefail
export DB_LANE="${DB_LANE:-h}" DB_PORT="${DB_PORT:-5597}"
cd "$(dirname "$0")/../../.."
HERE=_acceptance/bang-hang-mot-dong-cong-cu/rang
SPEC=tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts
DBSPEC=tests/e2e-db/bang-hang-mot-dong-cong-cu.spec.ts
PW=(npx playwright test --project=1440 --retries=0 --reporter=line)
DB=(npx playwright test -c playwright.db.config.ts --project=1440 --retries=0 --reporter=line)
UNIT=(npx vitest run --coverage.enabled=false)
fail=0

# <label> <command…>: the command must pass.
green() {
  local label=$1; shift
  local out; out=$("$@" 2>&1); local code=$?
  grep -v "^\[WebServer\]" <<<"$out" | grep -E "AC-|Error|expect|passed|failed|skipped|✓|×|Test Files|Tests " | tail -40
  if [ $code -eq 0 ]; then echo "đạt: $label"; else echo "KHÔNG đạt: $label (mã $code)"; fail=1; fi
}

# ── E12: the sweep of the row's family (AC-10) ──────────────────────────────────────────────────────────────────────
# The old names: the strip of status chips and the two buttons «Nhóm theo …» and «Cột», read as a slot.
OLD='(data-slot="|")(status-strip|group-toggle|columns-toggle)"'
# Lines that keep an old name on purpose, each «file|words of the line»: other grids keep their buttons (Liên hệ, the
# generic sheet), the phone keeps its grouping button (AC-9), a helper falls back for the other grids, and the row's own
# tests assert the old names are gone.
ALLOWED=(
  'tests/grid-sheet.test.tsx|const TOOLS = ["sheet-tools", "group-toggle", "columns-toggle"]'
  'tests/e2e/lien-he.spec.ts|"columns-toggle «Cột» 28px"'
  'tests/e2e/the-dien-thoai.spec.ts|const TOOLBAR_SLOTS = ["phone-filter-button", "group-toggle", "save-view"]'
  "tests/e2e-db/goc-nhin.spec.ts|await page.locator('[data-slot=\"group-toggle\"]').filter({ visible: true }).click();"
  "tests/e2e/khung-luoi-3.spec.ts|else await page.locator('[data-slot=\"columns-toggle\"]:visible').click();"
)
OWN='tests/(status-menu|display-menu)[^/]*\.test\.tsx?|tests/(e2e|e2e-db)/bang-hang-mot-dong-cong-cu'

# <files…>: prints «old test still reads <name>: <file>» for each line of a file that reads an old name and is not allowed.
sweep() {
  local f line allowed a
  for f in "$@"; do
    [[ $f =~ ^($OWN) ]] && continue
    while IFS= read -r line; do
      allowed=0
      for a in "${ALLOWED[@]}"; do
        [ "${a%%|*}" = "$f" ] && [[ $line == *"${a#*|}"* ]] && allowed=1
      done
      [ $allowed = 1 ] && continue
      echo "old test still reads $(grep -oE 'status-strip|group-toggle|columns-toggle' <<<"$line" | head -1): $f"
    done < <(grep -E "$OLD" "$f" | sed -E 's/^[[:space:]]+//')
  done
}

# <file> <text at main> <text now>: «expects dropped in <file>: <main> → <head>» when the file lost an expect(.
expects() {
  local m h
  m=$(grep -o "expect(" <<<"$2" | wc -l | tr -d ' ')
  h=$(grep -o "expect(" <<<"$3" | wc -l | tr -d ' ')
  echo "expects $1: $m → $h"
  [ "$h" -lt "$m" ] && echo "expects dropped in $1: $m → $h"
  return 0
}

# <file> <text at main> <text now>: the grid-height floors of khung-luoi-va-ngan-chi-tiet-3 AC-1 never go down.
heights() {
  local m h
  m=$(grep -oE "wanted at least [0-9]+ px" <<<"$2" | grep -oE "[0-9]+" | sort -n | tr '\n' ' ')
  h=$(grep -oE "wanted at least [0-9]+ px" <<<"$3" | grep -oE "[0-9]+" | sort -n | tr '\n' ' ')
  echo "height floors $1: main [$m] head [$h]"
  [ "$m" != "$h" ] && echo "height bound loosened in $1"
  return 0
}

e12() {
  local base; base=$(git merge-base HEAD origin/main)
  local files; files=$(git ls-files tests 'src/**/*.test.ts' 'src/**/*.test.tsx' | grep -E '\.(ts|tsx)$')
  local cmd="git ls-files tests 'src/**/*.test.ts*' | grep -E \"$OLD\" (trừ ${#ALLOWED[@]} dòng được phép)"
  local found; found=$(sweep $files)
  echo "lệnh: $cmd"
  echo "tệp còn đọc tên cũ: $(grep -c . <<<"$found" | tr -d ' ')"
  [ -n "$found" ] && { echo "$found"; fail=1; }
  local f out=""
  for f in $(git diff --name-only "$base" -- tests | grep -vE "$OWN"); do
    out+=$(expects "$f" "$(git show "$base:$f" 2>/dev/null)" "$(cat "$f" 2>/dev/null)")$'\n'
  done
  echo -n "$out"
  grep -q "^expects dropped" <<<"$out" && fail=1
  for f in tests/e2e/khung-luoi-3.spec.ts tests/e2e-db/khung-luoi-3.spec.ts; do
    out=$(heights "$f" "$(git show "$base:$f")" "$(cat "$f")")
    echo "$out"
    grep -q "loosened" <<<"$out" && fail=1
  done
  [ $fail = 0 ] && echo "đạt: E12 quét họ — 0 tệp đọc tên cũ, không bài nào bớt phép so, ngưỡng chiều cao giữ"
}

# <label> <pinned message> <output>: the broken run must print the pinned message.
red() {
  if grep -qF -- "$2" <<<"$3"; then echo "đạt: $1 đỏ với «$2»"; else echo "KHÔNG đạt: $1 không ra «$2»"; fail=1; fi
}

e12_do() {
  local tmp; tmp=$(mktemp -d)
  mkdir -p "$HERE/do"
  local log="$HERE/do/E12-$(date -u +%Y%m%dT%H%M%SZ).log"
  {
    # A test left reading the strip, under a name the sweep has never seen.
    mkdir -p "$tmp/tests"
    printf '%s\n' "await page.locator('[data-slot=\"status-strip\"]').click();" >"$tmp/tests/cu.spec.ts"
    red "E12 bài cũ đọc dải" "old test still reads status-strip: tests/cu.spec.ts" \
      "$(cd "$tmp" && sweep tests/cu.spec.ts)"
    local src=tests/e2e/sheet.spec.ts now
    now=$(cat "$src")
    red "E12 bớt một expect" "expects dropped in $src:" \
      "$(expects "$src" "$now" "$(perl -0pe 's/expect\(/void(/' <<<"$now")")"
    src=tests/e2e/khung-luoi-3.spec.ts
    now=$(cat "$src")
    red "E12 nới ngưỡng chiều cao" "height bound loosened in $src" \
      "$(heights "$src" "$now" "$(sed -E 's/wanted at least 614 px/wanted at least 600 px/' <<<"$now")")"
  } 2>&1 | tee "$log"
  grep -q "KHÔNG đạt" "$log" && fail=1
  rm -rf "$tmp"
  echo "ghi: $log"
}

case "${1:-}" in
  E1) green "E1 một dòng (1024, 1440; ngắn nhất, rộng nhất, có ngăn hồ sơ) và chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-1 · " ;;
  E2)
    green "E2 đơn vị status counts" "${UNIT[@]}" tests/status-menu.test.tsx -t "status counts"
    green "E2 danh sách và số ở 1440, chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-2 · " ;;
  E3)
    green "E3 đơn vị chữ của nút" "${UNIT[@]}" tests/status-menu.test.tsx -t "status button words"
    green "E3 chọn bằng nút giữ nơi, lọc, sắp; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-3 · " ;;
  E4) green "E4 đường dẫn: lần vẽ đầu, trang sống, tải lại; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-4 · " ;;
  E5)
    green "E5 đơn vị told chip" "${UNIT[@]}" tests/status-menu.test.tsx -t "told chip"
    green "E5 dải Đang lọc và Xoá tất cả; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-5 · " ;;
  E6)
    green "E6 đơn vị Hiển thị" "${UNIT[@]}" tests/display-menu.test.tsx
    green "E6 Hiển thị ở 1440; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-6 · "
    green "E6 bài cũ của bảng dùng tay như sheet, bước bấm qua menu" "${PW[@]}" tests/e2e/sheet.spec.ts ;;
  E7)
    green "E7 góc nhìn giữ trạng thái của nút; chiều đỏ" "${DB[@]}" "$DBSPEC"
    green "E7 đổi tên, xoá góc nhìn (bài cũ của hàng 2c)" "${DB[@]}" tests/e2e-db/goc-nhin.spec.ts --grep "^rename$|^remove$|rename|remove" ;;
  E8) green "E8 đường kẻ trên bảng, không thêm chiều cao; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-8 · " ;;
  E9) green "E9 điện thoại và bàn phím; chiều đỏ" "${PW[@]}" "$SPEC" --grep "AC-9 · " ;;
  E12) e12 ;;
  E12-do) e12_do ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E12|E12-do>" >&2; exit 2 ;;
esac
exit $fail
