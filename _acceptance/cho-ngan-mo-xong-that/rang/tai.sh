#!/usr/bin/env bash
# E6 (AC-6): the @cho cases of settle.spec.ts under load (CPU four times slower, eight workers, each test 20 times, four
# sizes), then the control on the same machine: «ngan mo» calling the old openSheet with late frames must go red at
# least once, or the run does not tell the two waits apart. Run from the repository root, on a mini slot.
set -uo pipefail
cd "$(dirname "$0")/../../.."
export E2E_CPU_THROTTLE=4 NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY=
SPEC=tests/e2e/settle.spec.ts
LOAD=(--repeat-each=20 --workers=8 --reporter=line)

# The new waits only: the controls («…: ham cu …») time the old wait, which a slowed CPU fools 78 times in 80, not 80;
# they run in E2, E3 and E5, and the control below is the load's own.
out=$(npx playwright test "$SPEC" --grep @cho --grep-invert "ham cu" "${LOAD[@]}" 2>&1); rc=$?
printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -aE '^ +[0-9]+\) |Error: ' | head -40
printf '%s\n' "$out" | tail -8
total=$(printf '%s\n' "$out" | grep -oE '[0-9]+ passed' | tail -1)
echo "tong lan chay qua: ${total:-0}"
[ "$rc" -eq 0 ] || { echo "E6: cac bai @cho do duoi tai" >&2; exit 1; }

# Late frames, not the CPU throttle, open the gap the old wait returns in (evidence of 22/12): 150 ms a frame.
ctl=$(CHO_DOI_CHUNG=1 CHO_KHUNG_TRE=150 npx playwright test "$SPEC" --grep "cho ngan ngan mo( |$)" "${LOAD[@]}" 2>&1); crc=$?
red=$(printf '%s\n' "$ctl" | grep -cE 'running animations after openSheet|ngan chua mo xong' || true)
echo "doi chung (ham cu, khung tre 150 ms): ma thoat $crc, $red dong do ghim"
if [ "$crc" -eq 0 ] || [ "$red" -eq 0 ]; then
  echo "tai khong tai hien loi" >&2
  exit 1
fi
