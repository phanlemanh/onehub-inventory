#!/usr/bin/env bash
# The evals of on-dinh-bai-chap-chon, one id per call: bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh <E1..E7>
# E1, E2 and E6 left with their criteria on 21/12 and exit 2. E4 and E7 also run their red side on the same objects (the file at the pinned base, or a copy broken in one way)
# and fail when a red side does not go red with its pinned message: a measure that never went red proves nothing.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
R=_acceptance/on-dinh-bai-chap-chon/rang
OUT=.acceptance-runs/on-dinh-bai-chap-chon
mkdir -p "$OUT/goc"
# The red sides compare with main as this branch was cut from it (8302e8aa). Pinned, not worked out at run time: after
# the merge the merge-base is HEAD itself, and a red side read from it would be the fixed file.
BASE=8302e8aaed452d0a90e27371d3acebd05c460729
[ "$(git rev-list --count "HEAD..$BASE" 2>/dev/null)" = 0 ] || {
  echo "chay.sh: mốc so $BASE không phải tổ tiên của HEAD — nhánh đã bị dựng lại, ghim lại mốc" >&2
  exit 2
}
LS=src/modules/company-config/ui/layer-screen.test.tsx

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
goc() { git show "$BASE:$1" >"$OUT/goc/$(basename "$1")" && echo "$OUT/goc/$(basename "$1")"; }

case "${1:-}" in
  E1)
    echo "chay.sh: $1 đã cắt khỏi hồ sơ ngày 21/12 cùng AC của nó (G, K-2012-59; #377 sửa gốc hai ca layer-screen)" >&2
    exit 2
    ;;
  E2)
    echo "chay.sh: $1 đã cắt khỏi hồ sơ ngày 21/12 cùng AC của nó (G, K-2012-59; #377 sửa gốc hai ca layer-screen)" >&2
    exit 2
    ;;
  E4)
    node "$R/kiem-h1.mjs" || exit 1
    # The matrix written ahead (design.md): one copy per way of moving to another page, the read right after it. Each
    # must go red on its own line; the copy with no move between the wait and the read must stay green.
    i=0
    while IFS= read -r buoc; do
      i=$((i + 1))
      printf 'test("ma tran", async ({ page }) => {\n  await expect(page.locator("h1")).toHaveCount(1);\n  %s\n  await expect(page.locator("h1")).toHaveText("x");\n});\n' "$buoc" >"$OUT/ma-tran-$i.ts"
      do_do "ma trận $i: $buoc" "đọc h1 không chờ một thẻ: $OUT/ma-tran-$i.ts:4" \
        node "$R/kiem-h1.mjs" --tep "tests/e2e/shell.spec.ts=$OUT/ma-tran-$i.ts"
    done <<'BUOC'
await page.goto("/inventory");
await page.reload();
await page.goBack();
await page.goForward();
await page.waitForURL("/inventory");
await page.getByRole("link").click();
await page.getByRole("link").dblclick();
await page.getByRole("link").tap();
await page.getByRole("checkbox").check();
await page.getByRole("combobox").selectOption("a");
await page.getByRole("link").press("Enter");
await page.keyboard.press("Enter");
await page.evaluate(() => { location.href = "/inventory"; });
BUOC
    printf 'test("doi chung", async ({ page }) => {\n  await expect(page.locator("h1")).toHaveCount(1);\n  await expect(page.locator("h1")).toHaveText("x");\n});\n' >"$OUT/ma-tran-0.ts"
    node "$R/kiem-h1.mjs" --tep "tests/e2e/shell.spec.ts=$OUT/ma-tran-0.ts" >/dev/null ||
      { echo "chay.sh: đối chứng dương của ma trận đỏ (không có bước chuyển trang mà vẫn bị gọi tên)" >&2; exit 1; }
    echo "chay.sh: ma trận $i bước chuyển trang đều đỏ đúng dòng; đối chứng không bước nào thì xanh"
    args=()
    for f in account app-shell bo-nut frame hom-nay shell; do
      args+=(--tep "tests/e2e/$f.spec.ts=$(goc "tests/e2e/$f.spec.ts")")
    done
    log="$(node "$R/kiem-h1.mjs" "${args[@]}" 2>&1)"
    code=$?
    n="$(grep -c 'đọc h1 không chờ một thẻ:' <<<"$log")"
    if [ "$code" != 1 ] || [ "$n" != 21 ] || ! grep -qF "$OUT/goc/app-shell.spec.ts:548" <<<"$log"; then
      echo "chay.sh: chiều đỏ không đỏ (1, gốc nhánh): thoát $code, $n dòng, cần 1, 21 dòng và app-shell.spec.ts:548" >&2
      printf '%s\n' "$log" >&2
      exit 1
    fi
    echo "chay.sh: chiều đỏ 1 (gốc nhánh) đỏ đúng: 21 lần đọc h1 không chờ, có app-shell.spec.ts:548"
    # Red 2: the branch's app-shell with the one wait before the :541 phone read taken out.
    awk '/App Shell on a phone/{f=1} f && /toHaveCount\(1\)/ && !d {d=1; next} 1' \
      tests/e2e/app-shell.spec.ts >"$OUT/app-shell.bo-cho.ts"
    do_do "2 (bỏ một lần chờ)" "đọc h1 không chờ một thẻ: $OUT/app-shell.bo-cho.ts:" \
      node "$R/kiem-h1.mjs" --tep "tests/e2e/app-shell.spec.ts=$OUT/app-shell.bo-cho.ts"
    ;;
  E5)
    # The phone case of app-shell (:541, light and dark) ten times over at 360, with no retry. DATABASE_URL is blank as on
    # CI and as the repo's e2e suite runs it (`DATABASE_URL= make e2e`): with a database set the app asks to sign in.
    DATABASE_URL= PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e5.json" npx playwright test tests/e2e/app-shell.spec.ts --project=360 \
      -g "no column takes the screen" --repeat-each=10 --retries=0 --reporter=list,json
    code=$?
    node "$R/bao-e5.mjs" "$OUT/e5.json" || exit 1
    exit "$code"
    ;;
  E6)
    echo "chay.sh: $1 đã cắt khỏi hồ sơ ngày 21/12 cùng AC của nó (G, K-2012-59; #377 sửa gốc hai ca layer-screen)" >&2
    exit 2
    ;;
  E7)
    node "$R/kiem-diff.mjs" || exit 1
    perl -pe 's/^(\s*)(await expect\(page\.locator\("h1"\)\)\.toHaveCount\(1\);)$/$1$2\n$1test.describe.configure({ retries: 1 });/ if $. == 16' \
      tests/e2e/shell.spec.ts >"$OUT/shell.retries.ts"
    do_do "1 (thêm retries)" "ngoài phép: tests/e2e/shell.spec.ts: thêm «test.describe.configure({ retries: 1 });»" \
      node "$R/kiem-diff.mjs" --tep "tests/e2e/shell.spec.ts=$OUT/shell.retries.ts"
    grep -vF 'locator("h1")).toBeVisible()' tests/e2e/shell.spec.ts >"$OUT/shell.bo-expect.ts"
    do_do "2 (bỏ một dòng expect)" "ngoài phép: tests/e2e/shell.spec.ts: bỏ «await expect(" \
      node "$R/kiem-diff.mjs" --tep "tests/e2e/shell.spec.ts=$OUT/shell.bo-expect.ts"
    { cat "$LS"; echo "// một dòng thêm"; } >"$OUT/layer-screen.them.tsx"
    do_do "3 (đổi tệp layer-screen)" "ngoài phép: $LS: tệp ngoài danh sách" \
      node "$R/kiem-diff.mjs" --tep "$LS=$OUT/layer-screen.them.tsx"
    # Control for red side 3: the same file unchanged is not a change, so it stays green.
    cp "$LS" "$OUT/layer-screen.y-nguyen.tsx"
    node "$R/kiem-diff.mjs" --tep "$LS=$OUT/layer-screen.y-nguyen.tsx" >/dev/null || {
      echo "chay.sh: đối chứng chiều đỏ 3 (layer-screen không đổi) không xanh" >&2
      exit 1
    }
    echo "chay.sh: đối chứng chiều đỏ 3 (layer-screen không đổi) xanh"
    do_do "4 (xoá hẳn một tệp spec)" "ngoài phép: tests/e2e/shell.spec.ts: tệp bị xoá" \
      node "$R/kiem-diff.mjs" --tep "tests/e2e/shell.spec.ts=$OUT/khong-co-tep.ts"
    printf 'import { test } from "@playwright/test";\ntest("x", async () => {});\n' >"$OUT/moi.spec.ts"
    do_do "5 (thêm một tệp spec mới)" "ngoài phép: tests/e2e/moi.spec.ts: thêm «test(" \
      node "$R/kiem-diff.mjs" --tep "tests/e2e/moi.spec.ts=$OUT/moi.spec.ts"
    ;;
  *)
    echo "chay.sh: cần một mã E1..E7" >&2
    exit 2
    ;;
esac
