#!/usr/bin/env bash
# Commands of the record goi-y-nep-cho-trang-gan, one per eval: bash _acceptance/goi-y-nep-cho-trang-gan/rang/chay.sh <E1..E4>
# E1 and E2 are new measures: green on the real spec, red on the spec at the pinned base and on a copy broken one way,
# with the message pinned. E3 runs the fold-hint case with the browser's CPU slowed 4x and 6x, on a copy of the spec at
# the base (must go red) and a copy of the spec as it is (must stay green); the copies live under .acceptance-runs/,
# never under tests/. E4 runs the IA-3 group on a computer as it is, no retry.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
R=_acceptance/goi-y-nep-cho-trang-gan/rang
SPEC=tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts
OUT=.acceptance-runs/goi-y-nep-cho-trang-gan
mkdir -p "$OUT"
# main as it stood before this row (d74769a0, 2026-12-13). Pinned, not worked out at run time: after the merge the
# merge-base is HEAD itself, and a red side read from it would be the green file.
BASE="${GOI_Y_BASE:-d74769a0b292d26ff510b73f6862980fd7222487}"
[ "$(git rev-list --count "HEAD..$BASE" 2>/dev/null)" = 0 ] || {
  echo "chay.sh: mốc so $BASE không phải tổ tiên của HEAD — ghim lại mốc" >&2
  exit 2
}
# The base must still be the spec this row changed: a later change to it makes the diff of E2 and the base copy of E3
# wrong. Two ways it comes: main changed the spec in a commit this tree does not have yet, or this tree holds a change
# to the spec besides the row's own one commit (main merged in, or a later change after the row reached main). Only
# commits main has and HEAD lacks count in the first: once the row is merged, main's own copy of the row is not a
# change after the base.
MAIN="$(git rev-parse --verify -q origin/main || git rev-parse main)"
if [ -n "$(git log --format=%h "HEAD..$MAIN" -- "$SPEC")" ] ||
  [ "$(git log --no-merges --format=%h "$BASE..HEAD" -- "$SPEC" | grep -c .)" -gt 1 ]; then
  echo "chay.sh: mốc cũ, cần ghim lại: $SPEC đã đổi sau $BASE ngoài commit của hàng này" >&2
  exit 2
fi

# do_do <label> <pinned text> <command...>: the command must exit 1 and print the pinned text.
do_do() {
  local nhan="$1" ghim="$2" log code
  shift 2
  log="$("$@" 2>&1)"
  code=$?
  if [ "$code" != 1 ] || ! grep -qF -- "$ghim" <<<"$log"; then
    echo "chay.sh: chiều đỏ không đỏ ($nhan): thoát $code, cần 1 với «$ghim»" >&2
    printf '%s\n' "$log" >&2
    exit 1
  fi
  echo "chay.sh: chiều đỏ $nhan đỏ đúng: $(grep -F -- "$ghim" <<<"$log" | head -1)"
}

# throttled_copy <source spec text on stdin> <out file>: imports made absolute, and the beforeEach of the IA-3 group
# slows the browser's CPU by CPU_RATE before it opens the page.
throttled_copy() {
  sed -e "s#from \"\./#from \"$PWD/tests/e2e/#g" -e "s#from \"\.\./\.\./#from \"$PWD/#g" >"$1"
  node -e '
    const fs = require("fs"); const f = process.argv[1]; let s = fs.readFileSync(f, "utf8");
    const at = s.indexOf("test.describe(\"IA-3 on a computer\"");
    const k = s.indexOf("await page.context().clearCookies();", at);
    if (at < 0 || k < 0) { console.error("chay.sh: không thấy beforeEach của IA-3"); process.exit(2); }
    const slow = "{ const cdp = await page.context().newCDPSession(page); await cdp.send(\"Emulation.setCPUThrottlingRate\", { rate: Number(process.env.CPU_RATE) }); }\n    ";
    fs.writeFileSync(f, s.slice(0, k) + slow + s.slice(k));' "$1" || exit 2
}

# count <log> <word>: cases of the fold-hint test the list reporter marked with that sign.
count() { grep -E "$2" "$1" | grep -c "a press on the fold.s hint" || true; }

case "${1:-}" in
  E1)
    node "$R/kiem-cho.mjs" "$SPEC" || exit 1
    git show "$BASE:$SPEC" >"$OUT/goc.spec.ts"
    do_do "1 (mốc main)" "beforeEach không chờ trang gắn xong sau khi cột mở: $OUT/goc.spec.ts:" \
      node "$R/kiem-cho.mjs" "$OUT/goc.spec.ts"
    # Red 2: the wait moved before the page is opened — it waits for nothing.
    node -e '
      const fs = require("fs"); const [src, out] = process.argv.slice(1); const l = fs.readFileSync(src, "utf8").split("\n");
      const r = l.findIndex((x) => /^\s*await pageReady\(page\);\s*$/.test(x)); const g = l.findIndex((x, i) => i < r && /page\.goto\("\/inventory"\)/.test(x));
      if (r < 0 || g < 0) { console.error("không thấy chờ"); process.exit(2); }
      const [w] = l.splice(r, 1); l.splice(g, 0, w); fs.writeFileSync(out, l.join("\n"));' "$SPEC" "$OUT/som.spec.ts" || exit 2
    do_do "2 (chờ trước khi mở trang)" "beforeEach không chờ trang gắn xong sau khi cột mở: $OUT/som.spec.ts:" \
      node "$R/kiem-cho.mjs" "$OUT/som.spec.ts"
    ;;
  E2)
    git diff -U0 "$BASE" -- "$SPEC" | node "$R/kiem-diff.mjs" || exit 1
    git show "$BASE:$SPEC" >"$OUT/truoc.ts"
    sed 's/^test.describe("IA-3 on a computer", () => {$/test.describe("IA-3 on a computer", () => {\n  test.describe.configure({ retries: 2 });/' \
      "$SPEC" >"$OUT/sau-retries.ts"
    diff_red() { { git diff --no-index -U0 "$OUT/truoc.ts" "$OUT/sau-retries.ts" || true; } | node "$R/kiem-diff.mjs"; }
    do_do "1 (thêm thử lại)" "dòng thêm ngoài phép:   test.describe.configure({ retries: 2 });" diff_red
    # Red 2: the beforeEach's own check that the column is open removed.
    awk 'BEGIN{d=0} !d && /await page.goto\("\/inventory"\);/ {print; getline; if ($0 ~ /data-state", "open"/) {d=1; next}} {print}' \
      "$SPEC" >"$OUT/sau-bo-expect.ts"
    diff_red2() { { git diff --no-index -U0 "$OUT/truoc.ts" "$OUT/sau-bo-expect.ts" || true; } | node "$R/kiem-diff.mjs"; }
    do_do "2 (bỏ một expect)" 'dòng bỏ ngoài phép:     await expect(page.locator(COLUMN)).toHaveAttribute("data-state", "open");' diff_red2
    # Red 3: a loosening hidden behind a trailing comment is not a comment.
    sed 's/^    await pageReady(page);$/    await pageReady(page);\n    test.slow(); \/\/ x/' "$SPEC" >"$OUT/sau-slow.ts"
    diff_red3() { { git diff --no-index -U0 "$OUT/truoc.ts" "$OUT/sau-slow.ts" || true; } | node "$R/kiem-diff.mjs"; }
    do_do "3 (nới sau chú thích cuối dòng)" "dòng thêm ngoài phép:     test.slow(); // x" diff_red3
    ;;
  E3)
    rm -rf "$OUT/specs" && mkdir -p "$OUT/specs"
    git show "$BASE:$SPEC" | throttled_copy "$OUT/specs/goc.spec.ts"
    throttled_copy "$OUT/specs/sua.spec.ts" <"$SPEC"
    bad=0
    for rate in 4 6; do
      for side in goc sua; do
        log="$OUT/e3-$side-x$rate.log"
        DATABASE_URL= CPU_RATE=$rate npx playwright test -c "$R/pw.config.ts" "$side.spec.ts" -g "a press on the fold.s hint" \
          --project=1024 --project=1440 --repeat-each=4 --retries=0 --workers=1 >"$log" 2>&1
        ok="$(count "$log" "✓")"; ko="$(count "$log" "✘")"
        # Every red must be the 5 s wait for the hint to show; any other red (goto, the column, a timeout of the test)
        # is «đỏ lạ» and the reproduction does not count.
        tip="$(grep -cF "Locator: locator('[role=\"tooltip\"]')" "$log" || true)"
        la=$((ko - tip))
        echo "chay.sh: CPU x$rate, $side: $ok xanh, $ko đỏ trên 8, $la đỏ lạ ($log)"
        if [ "$la" != 0 ]; then echo "chay.sh: có lượt đỏ không phải vì gợi ý không hiện ở CPU x$rate ($side)" >&2; bad=1; fi
        if [ "$side" = sua ] && { [ "$ok" != 8 ] || [ "$ko" != 0 ]; }; then echo "chay.sh: bản sửa không xanh 8/8 ở CPU x$rate" >&2; bad=1; fi
        if [ "$side" = goc ] && [ "$ko" -lt 6 ]; then echo "chay.sh: mốc main đỏ $ko/8 ở CPU x$rate, cần ít nhất 6 — phép thử không tái hiện lỗi" >&2; bad=1; fi
      done
    done
    rm -rf "$OUT/specs"
    exit $bad
    ;;
  E4)
    log="$OUT/e4.log"
    DATABASE_URL= npx playwright test "$SPEC" -g "IA-3 on a computer" --project=1024 --project=1440 --retries=0 --workers=1 >"$log" 2>&1
    code=$?
    # Count from Playwright's summary lines: the dev server also prints «✓ Ready», so counting ticks over-counts.
    ok="$(sed -n 's/^ *\([0-9][0-9]*\) passed.*/\1/p' "$log" | tail -1)"; ok="${ok:-0}"
    ko="$(sed -n 's/^ *\([0-9][0-9]*\) failed.*/\1/p' "$log" | tail -1)"; ko="${ko:-0}"
    echo "chay.sh: nhóm IA-3 trên máy tính: $ok xanh, $ko đỏ ($log)"
    [ "$code" = 0 ] && [ "$ko" = 0 ] && [ "$ok" -ge 18 ] || { tail -40 "$log" >&2; exit 1; }
    ;;
  *)
    echo "dùng: chay.sh E1|E2|E3|E4" >&2
    exit 2
    ;;
esac
