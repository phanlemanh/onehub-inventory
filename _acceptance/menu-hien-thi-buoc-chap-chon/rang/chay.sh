#!/usr/bin/env bash
# Commands of the record menu-hien-thi-buoc-chap-chon, one per eval, run from the repository root.
# Usage: bash _acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh <E1|E2|E3>
set -uo pipefail
cd "$(dirname "$0")/../../.."
STEP=tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts
OLD=bc32c803 # main where the run 50499129399 went red
FIX=18ac1971 # the commit of the fix, made right on top of OLD
RUN=.acceptance-runs/menu-hien-thi-buoc-chap-chon
proof() { FORCE_COLOR=0 BUOC=$1 npx playwright test -c _acceptance/menu-hien-thi-buoc-chap-chon/rang/pw.config.ts --project=1440 --retries=0 2>&1; }
case "${1:-}" in
  E1)
    mkdir -p $RUN/tests/e2e
    # The old step, from history when this checkout has it, else the copy kept in the record; imports made to fit.
    cp _acceptance/menu-hien-thi-buoc-chap-chon/rang/buoc-cu.txt $RUN/tests/e2e/buoc-cu.ts
    if git cat-file -e $OLD:$STEP 2>/dev/null; then
      git show $OLD:$STEP | sed 's#"../../src/#"../../../../src/#' | diff -q - $RUN/tests/e2e/buoc-cu.ts >/dev/null || {
        echo "E1: the kept copy of the old step is not the one of $OLD" >&2; exit 1; }
    fi
    out=$(proof cu); code=$?
    printf '%s\n' "$out" | grep -vE '^\[WebServer\]' | tail -40
    if [ $code -eq 0 ] || ! grep -qE '^ *2 failed' <<<"$out" ||
      ! grep -q "name: 'Giá chào'" <<<"$out" || ! grep -q "menuitemradio" <<<"$out"; then
      echo "E1: the old step did not go red on both menus" >&2; exit 1; fi
    echo "E1: bước cũ đỏ 2 trên 2"
    out=$(proof moi); code=$?
    printf '%s\n' "$out" | grep -vE '^\[WebServer\]' | tail -12
    if [ $code -ne 0 ] || ! grep -qE '^ *3 passed' <<<"$out"; then echo "E1: the new step is not green" >&2; exit 1; fi
    echo "E1: bước mới xanh 3 trên 3"
    ;;
  E2)
    out=$(FORCE_COLOR=0 npx playwright test tests/e2e/dan-tu-excel.spec.ts --project=1440 --retries=0 --repeat-each=10 -g "dong-ngan-cot-an" 2>&1)
    code=$?
    printf '%s\n' "$out" | grep -vE '^\[WebServer\]' | tail -15
    if [ $code -ne 0 ] || ! grep -qE '^ *10 passed' <<<"$out"; then echo "E2: not 10 of 10" >&2; exit 1; fi
    npx playwright test tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts --project=360 --project=1440 --retries=0
    ;;
  E3)
    # The step file only: no longer wait, no retry, no test file touched.
    git cat-file -e $OLD:$STEP 2>/dev/null || { echo "E3: needs the history up to $OLD" >&2; exit 1; }
    d=$(git diff -U0 $OLD -- $STEP)
    [ -n "$d" ] || { echo "E3: the step is still the old one" >&2; exit 1; }
    # Both ends are fixed commits, so the answer stays the same after the merge.
    git cat-file -e $FIX^{commit} 2>/dev/null || { echo "E3: needs the history with $FIX" >&2; exit 1; }
    files=$(git diff --name-only $OLD $FIX -- tests playwright.config.ts playwright.db.config.ts)
    [ "$files" = "$STEP" ] || { echo "E3: other test files changed: $files" >&2; exit 1; }
    pat='timeout|waitForTimeout|retries|retry|toPass|\.catch\('
    [ "$(printf '+ await page.waitForTimeout(5)\n+ x.catch(() => 1)\n' | grep -cE "$pat")" = 2 ] || { echo "E3: the pattern catches nothing" >&2; exit 1; }
    if grep -E '^\+' <<<"$d" | grep -nE "$pat"; then echo "E3: a longer wait or a retry was added" >&2; exit 1; fi
    echo "E3: chỉ một tệp bước kiểm đổi, không nới chờ, không thử lại"
    ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
