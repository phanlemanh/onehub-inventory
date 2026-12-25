#!/usr/bin/env bash
# The grading bench of roi-ho-so-doc-mot-lan: bash _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh <E1|E2|E3>
# Exit 0 when the green side is green and every red side is red with its pinned message.
set -uo pipefail
cd "$(dirname "$0")/../../.."
H=_acceptance/roi-ho-so-doc-mot-lan/rang
OUT=.acceptance-runs/roi-ho-so-doc-mot-lan; mkdir -p "$OUT"
SPEC=tests/e2e/sua-ca-ho-so.spec.ts
HELD=tests/e2e/sua-ca-ho-so-giu-mo.spec.ts
export NO_COLOR=1
fail=0
rm -f "$HELD" # a run that was killed hard leaves the copy of E2 behind
red_with() { # <label> <pinned messages, one a line> <command…>
  local label=$1 want=$2; shift 2
  local out msg; out=$("$@" 2>&1); local code=$?
  local missing=""; while IFS= read -r msg; do grep -qF -- "$msg" <<<"$out" || missing+=" «$msg»"; done <<<"$want"
  if [ $code -eq 1 ] && [ -z "$missing" ]; then echo "đạt: $label đỏ với «${want//$'\n'/» «}»"
  else echo "KHÔNG đạt: $label, mã $code, thiếu:$missing"; tail -12 <<<"$out"; fail=1; fi
}
case "${1:-}" in
  E1) # the read cannot be caught half way, then the real screen twenty times in every way out
    npx playwright test -c $H/playwright.config.ts --reporter=line 2>&1 | tee "$OUT/e1-ban.log" | grep -E "passed|failed|Error"
    [ "${PIPESTATUS[0]}" -eq 0 ] && grep -qE "^ *14 passed" "$OUT/e1-ban.log" || { echo "KHÔNG đạt: bàn đo cần 14 passed"; fail=1; }
    npx playwright test $SPEC --grep "rời khi đang sửa" --grep-invert "chiều đỏ" --project=360 --project=1440 --repeat-each=20 --retries=0 --reporter=line > "$OUT/e1-that.log" 2>&1
    code=$?; grep -E "^ *[0-9]+ (passed|failed|flaky|skipped)|Error:" "$OUT/e1-that.log"
    # Six ways at 1440, «Đóng» and «Thôi» at 360, twenty times each; the case without a page («chiều đỏ») is left out.
    [ $code -eq 0 ] && grep -qE "^ *160 passed" "$OUT/e1-that.log" || { echo "KHÔNG đạt: màn thật cần 160 passed, mã $code"; fail=1; } ;;
  E2) # the real screen with the panel held open after «Ở lại»: the same test is red, and says what it read
    trap 'rm -f "$HELD"' EXIT
    node $H/giu-mo.mjs "$SPEC" "$HELD" || exit 2
    SAID=$'left after Đóng\nTimeout 5000ms exceeded while waiting on the predicate\nReceived: false'
    red_with "khung giữ mở ở 1440" "$SAID" npx playwright test "$HELD" --grep "rời khi đang sửa Đóng:" --project=1440 --retries=0 --reporter=line
    red_with "khung giữ mở ở 360" "$SAID" npx playwright test "$HELD" --grep "rời khi đang sửa Đóng:" --project=360 --retries=0 --reporter=line ;;
  E3)
    node $H/kiem-ham.mjs || fail=1
    pha() { red_with "$1" "$2" node $H/kiem-ham.mjs --thay "$3" "$4"; } # <label> <pinned message> <old text> <new text>
    pha "nới giờ chờ" "ngoài thân leftEdit đổi" '{ message: `left after ${by}` }' '{ message: `left after ${by}`, timeout: 15_000 }'
    pha "đổi câu khẳng định" "ngoài thân leftEdit đổi" '`left after ${by}` }).toBe(true)' '`left after ${by}` }).toBeDefined()'
    pha "bỏ một lối rời" "ngoài thân leftEdit đổi" '"mã căn", "Thôi"] as const' '"Thôi"] as const'
    pha "nuốt lỗi trong hàm" "thân leftEdit có «catch»" '  }, MIDDLE);' '  }, MIDDLE).catch(() => true);'
    red_with "sửa tệp khác" "src/x.ts: tệp ngoài danh sách" node $H/kiem-ham.mjs --them-tep src/x.ts ;;
  *) echo "usage: chay.sh E1|E2|E3" >&2; exit 2 ;;
esac
exit $fail
