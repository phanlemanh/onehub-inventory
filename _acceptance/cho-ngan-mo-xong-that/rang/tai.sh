#!/usr/bin/env bash
# E6 (AC-6): the @cho cases of settle.spec.ts under load (CPU four times slower, eight workers, each test 20 times, four
# sizes), then the control on the same machine: «ngan mo» calling the old openSheet must go red at least once, or the
# load does not tell the two waits apart. Run from the repository root, on a mini slot.
set -uo pipefail
cd "$(dirname "$0")/../../.."
export E2E_CPU_THROTTLE=4 NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY=
SPEC=tests/e2e/settle.spec.ts
LOAD=(--repeat-each=20 --workers=8 --reporter=line)

out=$(npx playwright test "$SPEC" --grep @cho "${LOAD[@]}" 2>&1); rc=$?
printf '%s\n' "$out" | tail -8
total=$(printf '%s\n' "$out" | grep -oE '[0-9]+ passed' | tail -1)
echo "tong lan chay qua: ${total:-0}"
[ "$rc" -eq 0 ] || { echo "E6: cac bai @cho do duoi tai" >&2; exit 1; }

ctl=$(CHO_DOI_CHUNG=1 npx playwright test "$SPEC" --grep "cho ngan ngan mo( |$)" "${LOAD[@]}" 2>&1); crc=$?
red=$(printf '%s\n' "$ctl" | grep -c 'running animations after openSheet' || true)
echo "doi chung (ham cu): ma thoat $crc, $red lan 'running animations after openSheet'"
if [ "$crc" -eq 0 ] || [ "$red" -eq 0 ]; then
  echo "tai khong tai hien loi" >&2
  exit 1
fi
