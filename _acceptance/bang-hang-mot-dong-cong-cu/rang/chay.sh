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

# The same two buttons read by their names in a browser test (the first run under the turn found two the slot sweep
# missed: sheet.spec's «nhóm» state and chuan-hoa-mo-can's grouping). Unit tests are left out: they render the generic
# grid, which keeps both buttons. Allowed: the phone's toolbar rows (the phone keeps «Nhóm theo …»), and khung-luoi-3's
# order of the other grids.
OLD_NAME='"(Nhóm theo Toà|Cột)"'
ALLOWED_NAME=(
  'tests/e2e-db/ap-0312.spec.ts|unchanged: ["Lọc", "Nhóm theo Toà", "Góc nhìn", "Thêm góc nhìn"],'
  'tests/e2e-db/ap-0312.spec.ts|changed: ["Lọc", "Nhóm theo Toà", "Góc nhìn"],'
  'tests/e2e/khung-luoi-3.spec.ts|"Nhóm theo Toà",'
  'tests/e2e/khung-luoi-3.spec.ts|"Cột",'
  'tests/e2e/khung-luoi-3.spec.ts|const columns = buttons.find((b) => name(b) === "Cột");'
  'tests/e2e/khung-luoi-3.spec.ts|if (opts.whole?.includes("Cột")) out.push("no gap from «Cột» to the views to measure");'
  'tests/e2e/sheet.spec.ts|["Lọc (1)", "Nhóm theo Toà", "Bỏ lọc Giá chào", "Xoá tất cả"]'
  'tests/e2e/sheet.spec.ts|: ["Lọc", "Nhóm theo Toà"],'
)

# «Tất cả hàng» (finding t5 of S4 round 1): before row BH-4 it was also the status strip's «all» chip; now it is only the
# second column's first entry. Every test line still naming it is listed below as the left column's, written ahead from
# the sweep at 5ae7a27a; a new line naming it, or `data-status="all"`, must be read here before it passes.
OLD_ALL='Tất cả hàng|Tất cả \$\{|data-status="all"'
ALLOWED_ALL=(
  'tests/bang-hang-cot-trai-gap.test.ts|//   E1 «three levels» — the «Bảng hàng» group with «Tất cả hàng», the «Dự án» head once, one line per project in the'
  'tests/bang-hang-cot-trai-gap.test.ts|it("no place: 3 × 8 × 15 and 3 × 20 show only «Tất cả hàng» and the project names", () => {'
  'tests/cot-thu-hai-chi-noi-chon.test.tsx|// Row IA-3 — the inventory'"'"'s second column lists places only: «Tất cả hàng», then one group per project with its'
  'tests/cot-thu-hai-chi-noi-chon.test.tsx|it("the inventory'"'"'s second column holds «Tất cả hàng» and nothing else before the places", () => {'
  'tests/cot-thu-hai-chi-noi-chon.test.tsx|it("the projects follow «Tất cả hàng», and no saved views or status shortcuts join them", () => {'
  'tests/cot-thu-hai-chi-noi-chon.test.tsx|const count: NavSection = { items: [{ href: "/inventory", title: "Tất cả hàng 12" }] };'
  'tests/dia-ly.test.tsx|it("one line per project after «Tất cả hàng», no counts, a complex holding its buildings", () => {'
  'tests/dia-ly.test.tsx|// The tree is the column'"'"'s own entries: the project lines sit in the same list as «Tất cả hàng».'
  'tests/dia-ly.test.tsx|// Row IA-3: the screen'"'"'s own group («Tất cả hàng») is the flat group now that the statuses left the column.'
  'tests/dia-ly.test.tsx|/** «Tất cả hàng» shows every row; throws when the picked place survived the press. */'
  'tests/dia-ly.test.tsx|it("«Tất cả hàng» pressed while it is still the lit entry drops the picked place too", async () => {'
  'tests/dia-ly.test.tsx|// «Tất cả hàng» is still the open entry, and pressing it reopens the screen. It must reopen with every row.'
  'tests/dia-ly.test.tsx|it("break: «Tất cả hàng» that reopens on the picked place is caught", () => {'
  'tests/e2e-db/bang-hang-cot-trai-gap.spec.ts|/** Tab from «Tất cả hàng» until the arrow of `name` has focus; throws when it never does. */'
  'tests/e2e-db/dia-ly.spec.ts|// No place lights: the address drops `vung`, so only «Tất cả hàng» stays lit.'
  'tests/e2e-db/dia-ly.spec.ts|/** «Tất cả hàng» shows every row with no place lit; throws when the place survived the press. */'
  'tests/e2e-db/dia-ly.spec.ts|test("«Tất cả hàng» after a pick drops the place; a status entry changes only its column", async ({'
  'tests/e2e-db/dia-ly.spec.ts|// Row IA-3: the projects follow the screen'"'"'s own group («Tất cả hàng»); the statuses left the column. Row BH-1: the'
  'tests/e2e/app-shell.spec.ts|const ALL_LISTINGS = `Tất cả ${LABELS.Listing.pref.toLocaleLowerCase("vi")}`;'
  'tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts|* The column'"'"'s entries on the sample company as it opens: «Tất cả hàng», then one folded line per project (row BH-1,'
  'tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts|/** One entry; `depth` counts the place lists it stands in (0: «Tất cả hàng» and the project lines). */'
  'tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts|// Row BH-1: «Tất cả hàng» and the project lines are the column'"'"'s own rows, the places inside them its sub-rows.'
  'tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts|expect(() => assertNoCount(["Tất cả hàng", "Đang bán 12"])).toThrow('
)

# <files…>: prints «old test still names Tất cả hàng: <file>» for each test line naming it outside the left column.
sweep_all() {
  local f line allowed a
  for f in "$@"; do
    [[ $f =~ ^($OWN) ]] && continue
    while IFS= read -r line; do
      allowed=0
      for a in "${ALLOWED_ALL[@]}"; do
        [ "${a%%|*}" = "$f" ] && [ "$line" = "${a#*|}" ] && allowed=1
      done
      [ $allowed = 1 ] && continue
      echo "old test still names Tất cả hàng: $f"
    done < <(grep -E "$OLD_ALL" "$f" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')
  done
}

# <files…>: prints «old test still presses <name>: <file>» for each browser-test line naming an old button.
sweep_names() {
  local f line allowed a
  for f in "$@"; do
    [[ $f =~ ^($OWN) ]] && continue
    while IFS= read -r line; do
      allowed=0
      for a in "${ALLOWED_NAME[@]}"; do
        [ "${a%%|*}" = "$f" ] && [[ $line == *"${a#*|}"* ]] && allowed=1
      done
      [ $allowed = 1 ] && continue
      echo "old test still presses $(grep -oE 'Nhóm theo Toà|Cột' <<<"$line" | head -1): $f"
    done < <(grep -E "$OLD_NAME" "$f" | sed -E 's/^[[:space:]]+//')
  done
}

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

# The grid-height floor of khung-luoi-va-ngan-chi-tiet-3 AC-1 is worked out when the test runs: the height measured on
# main plus the growth, per width (`const least = MAIN_SCROLL_HEIGHT[width] + GROWTH_PX`). So the floor is read from
# those two constants, and the rule that applies it is read as written; the message text the test prints is not read
# (finding t2 of S4 round 1: grepping «wanted at least N px» matched only the red test's message, and a file with no
# floor compared two empty lists and passed).
FLOOR_RULE=(
  'const least = MAIN_SCROLL_HEIGHT[width] + GROWTH_PX;'
  'if (got.body < least)'
)

# <text>: «1024=467 1440=614 », the floor per width, or nothing when the two constants are not there.
floors_of() {
  perl -0ne 'my ($m) = /const MAIN_SCROLL_HEIGHT = \{([^}]*)\}/; my ($g) = /const GROWTH_PX = (\d+);/;
    exit 0 unless defined $m && defined $g; while ($m =~ /(\d+):\s*(\d+)/g) { print "$1=" . ($2 + $g) . " " }' <<<"$1"
}

# <file> <text at main> <text now>: the floors never go down, and the rule applying them is unchanged.
heights() {
  local m h pair w v now r
  m=$(floors_of "$2")
  h=$(floors_of "$3")
  echo "height floors $1: main [$m] head [$h]"
  [ -z "$m" ] && echo "no height floor read in $1 at main"
  [ -z "$h" ] && echo "no height floor read in $1"
  for pair in $m; do
    w=${pair%%=*} v=${pair#*=}
    now=$(grep -oE "(^| )$w=[0-9]+" <<<" $h" | grep -oE "[0-9]+$")
    if [ -z "$now" ] || [ "$now" -lt "$v" ]; then echo "height bound loosened in $1: $w px wide, $v → ${now:-none}"; fi
  done
  for r in "${FLOOR_RULE[@]}"; do
    grep -qF -- "$r" <<<"$3" || echo "height floor rule changed in $1: «$r» is gone"
  done
  return 0
}

e12() {
  # The main this row is measured against, pinned: the tip of main the row last took in (BH-2 included). A base worked
  # out at run time would move to the row's own tip once it is merged, and every count would then compare a file with
  # itself and pass on nothing. Take main in again and this line moves with it, by hand.
  local base="${BH4_MAIN:-535e52d6ef11242056202e176fef2f6d0ca42a8b}"
  local files; files=$(git ls-files tests 'src/**/*.test.ts' 'src/**/*.test.tsx' | grep -E '\.(ts|tsx)$')
  local cmd="git ls-files tests 'src/**/*.test.ts*' | grep -E \"$OLD\" (trừ ${#ALLOWED[@]} dòng được phép)"
  local found; found=$(sweep $files)
  echo "lệnh: $cmd"
  echo "tệp còn đọc tên cũ: $(grep -c . <<<"$found" | tr -d ' ')"
  [ -n "$found" ] && { echo "$found"; fail=1; }
  local browser; browser=$(git ls-files 'tests/e2e/*.ts' 'tests/e2e-db/*.ts')
  found=$(sweep_names $browser)
  echo "lệnh: git ls-files 'tests/e2e/*.ts' 'tests/e2e-db/*.ts' | grep -E '$OLD_NAME' (trừ ${#ALLOWED_NAME[@]} dòng được phép)"
  echo "dòng còn bấm nút cũ theo tên: $(grep -c . <<<"$found" | tr -d ' ')"
  [ -n "$found" ] && { echo "$found"; fail=1; }
  local all; all=$(git ls-files tests 'src/**/*.test.ts' 'src/**/*.test.tsx' | grep -E '\.(ts|tsx)$')
  found=$(sweep_all $all)
  echo "lệnh: git ls-files tests 'src/**/*.test.ts*' | grep -E '$OLD_ALL' (trừ ${#ALLOWED_ALL[@]} dòng cột trái được phép)"
  echo "dòng còn gọi «Tất cả hàng» ngoài cột trái: $(grep -c . <<<"$found" | tr -d ' ')"
  [ -n "$found" ] && { echo "$found"; fail=1; }
  local f out="" compared=0
  for f in $(git diff --name-only "$base" -- tests | grep -vE "$OWN"); do
    out+=$(expects "$f" "$(git show "$base:$f" 2>/dev/null)" "$(cat "$f" 2>/dev/null)")$'\n'
    compared=$((compared + 1))
  done
  echo -n "$out"
  echo "bài cũ đã so số phép so: $compared tệp"
  grep -q "^expects dropped" <<<"$out" && fail=1
  # The row rewords old tests, so a count of none means the comparison read nothing (the class of finding t2).
  [ "$compared" -eq 0 ] && { echo "no old test compared against $base"; fail=1; }
  # The one test that holds the floor (tests/e2e-db/khung-luoi-3.spec.ts holds none: it was read here before and
  # compared nothing).
  f=tests/e2e/khung-luoi-3.spec.ts
  out=$(heights "$f" "$(git show "$base:$f")" "$(cat "$f")")
  echo "$out"
  grep -qE "loosened|no height floor|rule changed" <<<"$out" && fail=1
  [ $fail = 0 ] && echo "đạt: E12 quét họ — 0 tệp đọc tên cũ, 0 dòng bấm nút cũ theo tên, 0 dòng gọi «Tất cả hàng» ngoài cột trái, không bài nào bớt phép so, ngưỡng chiều cao giữ"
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
    # A browser test left pressing the grouping button by its name.
    printf '%s\n' 'await page.getByRole("button", { name: "Nhóm theo Toà" }).click();' >"$tmp/tests/ten.spec.ts"
    red "E12 bài cũ bấm nút theo tên" "old test still presses Nhóm theo Toà: tests/ten.spec.ts" \
      "$(cd "$tmp" && sweep_names tests/ten.spec.ts)"
    # A browser test pressing the old «all» status chip by its words, and one reading it by its data attribute.
    printf '%s\n' 'await toolbar.getByRole("button", { name: "Tất cả hàng" }).click();' >"$tmp/tests/tat-ca.spec.ts"
    red "E12 bài cũ bấm «Tất cả hàng» làm trạng thái" "old test still names Tất cả hàng: tests/tat-ca.spec.ts" \
      "$(cd "$tmp" && sweep_all tests/tat-ca.spec.ts)"
    printf '%s\n' "await page.locator('[data-status=\"all\"]').click();" >"$tmp/tests/all.test.tsx"
    red "E12 bài cũ đọc data-status all" "old test still names Tất cả hàng: tests/all.test.tsx" \
      "$(cd "$tmp" && sweep_all tests/all.test.tsx)"
    local src=tests/e2e/sheet.spec.ts now
    now=$(cat "$src")
    red "E12 bớt một expect" "expects dropped in $src:" \
      "$(expects "$src" "$now" "$(perl -0pe 's/expect\(/void(/' <<<"$now")")"
    src=tests/e2e/khung-luoi-3.spec.ts
    now=$(cat "$src")
    red "E12 nới phần lớn thêm" "height bound loosened in $src: 1440 px wide, 614 → 598" \
      "$(heights "$src" "$now" "$(sed -E 's/const GROWTH_PX = 32;/const GROWTH_PX = 16;/' <<<"$now")")"
    red "E12 hạ chiều cao đo trên main" "height bound loosened in $src: 1024 px wide, 467 → 417" \
      "$(heights "$src" "$now" "$(sed -E 's/1024: 435,/1024: 385,/' <<<"$now")")"
    red "E12 đổi luật so ngưỡng" "height floor rule changed in $src: «if (got.body < least)» is gone" \
      "$(heights "$src" "$now" "$(sed -E 's/if \(got\.body < least\)/if (got.body < least - 100)/' <<<"$now")")"
    red "E12 mốc so là chính đầu nhánh" "no old test compared against $(git rev-parse HEAD)" \
      "$(BH4_MAIN=$(git rev-parse HEAD) e12)"
    red "E12 tệp không có ngưỡng" "no height floor read in tests/e2e-db/khung-luoi-3.spec.ts at main" \
      "$(heights tests/e2e-db/khung-luoi-3.spec.ts "$(cat tests/e2e-db/khung-luoi-3.spec.ts)" "$(cat tests/e2e-db/khung-luoi-3.spec.ts)")"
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
  anh)
    # E10's frames, taken once at the graded commit into evidence/sau/; the measures above never write into the record.
    BH4_ANH=1 "${PW[@]}" "$SPEC" --grep "anh: the one-line" || fail=1
    ls _acceptance/bang-hang-mot-dong-cong-cu/evidence/sau/ ;;
  E12) e12 ;;
  E12-do) e12_do ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E9|E12|E12-do|anh>" >&2; exit 2 ;;
esac
exit $fail
