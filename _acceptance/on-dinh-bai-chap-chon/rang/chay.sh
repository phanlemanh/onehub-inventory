#!/usr/bin/env bash
# The evals of on-dinh-bai-chap-chon, one id per call: bash _acceptance/on-dinh-bai-chap-chon/rang/chay.sh <E1..E7>
# E1–E4 and E7 also run their red side on the same objects (the file at the pinned base, or a copy broken in one way)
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
PG=tools/proof_gate/proof-gate-0023.test.ts
PM=tests/proof-matrix-self.test.ts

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
    # Case (a) opens with exactly the four lines #377 gives it (rang/a-377.txt, copied from the PR's diff on 20/12).
    # The lines are read from #377's head at run time; a-377.txt is only the copy checked against it.
    git fetch -q origin pull/377/head:refs/remotes/k/pr377 || { echo "chay.sh: không lấy được đầu nhánh của #377" >&2; exit 2; }
    sha377="$(git rev-parse refs/remotes/k/pr377)"
    git show "$sha377:$LS" >"$OUT/pr377-layer-screen.test.tsx"
    node "$R/kiem-a.mjs" --nguon "$OUT/pr377-layer-screen.test.tsx" --sha "$sha377" "$LS" || exit 1
    do_do "1 (gốc nhánh)" "ca (a) khác dòng của #377" node "$R/kiem-a.mjs" "$(goc "$LS")"
    # Red 2: #377 moved on after the copy was taken — its comment line changed.
    sed 's|One turn and a part|One turn and a bit|' "$OUT/pr377-layer-screen.test.tsx" >"$OUT/pr377-doi.tsx"
    do_do "2 (#377 đổi sau bản chép)" "a-377.txt cũ hơn #377 $sha377" \
      node "$R/kiem-a.mjs" --nguon "$OUT/pr377-doi.tsx" --sha "$sha377" "$LS"
    ;;
  E2 | E3)
    nhom=$([ "$1" = E2 ] && echo b || echo c)
    node "$R/kiem-gio.mjs" --nhom "$nhom" || exit 1
    if [ "$nhom" = b ]; then
      do_do "1 (gốc nhánh)" "thiếu giờ riêng: $OUT/goc/layer-screen.test.tsx:" \
        node "$R/kiem-gio.mjs" --nhom b --tep "$LS=$(goc "$LS")"
    else
      do_do "1 (gốc nhánh)" "thiếu giờ riêng: $OUT/goc/proof-gate-0023.test.ts:" \
        node "$R/kiem-gio.mjs" --nhom c --tep "$PG=$(goc "$PG")" --tep "$PM=$(goc "$PM")"
      # Red 3: the list drifts from the numbers — a measured slow case raised under the threshold.
      node -e '
        const fs = require("fs"); const [src, dst] = process.argv.slice(1);
        const j = JSON.parse(fs.readFileSync(src, "utf8"));
        const [f] = Object.keys(j.ca); const [n] = Object.keys(j.ca[f]).filter((k) => Math.max(...j.ca[f][k]) >= 1000);
        j.ca[f][n] = [1, 1, 1]; fs.writeFileSync(dst, JSON.stringify(j)); console.log(n);
      ' _acceptance/on-dinh-bai-chap-chon/so-do/truoc-c.json "$OUT/so-do-ha.json" >"$OUT/so-do-ha.ten"
      do_do "3 (số đo lệch danh sách)" "trong danh sách mà số đo dưới 1000 ms:" \
        node "$R/kiem-gio.mjs" --nhom c --so-do "$OUT/so-do-ha.json"
    fi
    # Red 2: the shared limit raised instead.
    sed 's/testTimeout: 20_000/testTimeout: 60_000/' vitest.config.ts >"$OUT/vitest.config.ha.ts"
    do_do "2 (nâng trần chung)" "trần chung đổi: 20000 → 60000" \
      node "$R/kiem-gio.mjs" --nhom "$nhom" --cau-hinh "$OUT/vitest.config.ha.ts"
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
    # The phone case of app-shell (:541, light and dark) ten times over at 360, with no retry.
    PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/e5.json" npx playwright test tests/e2e/app-shell.spec.ts --project=360 \
      -g "no column takes the screen" --repeat-each=10 --retries=0 --reporter=list,json
    code=$?
    node "$R/bao-e5.mjs" "$OUT/e5.json" || exit 1
    exit "$code"
    ;;
  E6)
    # The three unit files, no retry; each listed case printed with its time next to its limit.
    NO_COLOR=1 npx vitest run "$LS" "$PG" "$PM" --coverage.enabled=false --retry=0 \
      --reporter=default --reporter=json --outputFile.json="$OUT/e6.json"
    code=$?
    node "$R/bao-e6.mjs" "$OUT/e6.json" || exit 1
    # The before/after measure of AC-6: three and three, alternating, on one machine.
    node "$R/kiem-xen-ke.mjs" || exit 1
    node -e 'const f=require("fs");const j=JSON.parse(f.readFileSync(process.argv[1],"utf8"));const i=j.luot.findLastIndex(r=>r.cay==="sau"&&r.tep==="layer-screen.test.tsx");j.luot.splice(i,1);f.writeFileSync(process.argv[2],JSON.stringify(j))' \
      "$A/so-do/xen-ke.json" "$OUT/xen-ke.thieu.json"
    do_do "1 (thiếu một lượt sau)" "thiếu số đo xen kẽ: closing the picker while a turn is on its way" \
      node "$R/kiem-xen-ke.mjs" "$OUT/xen-ke.thieu.json"
    exit "$code"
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
    ;;
  *)
    echo "chay.sh: cần một mã E1..E7" >&2
    exit 2
    ;;
esac
