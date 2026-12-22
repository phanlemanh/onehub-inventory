#!/usr/bin/env bash
# Commands of the record cho-ngan-mo-xong-that, one per eval, run from the repository root.
# Usage: bash _acceptance/cho-ngan-mo-xong-that/rang/chay.sh <E-id>
# E4 runs with E1 (evals.yaml gives it the same command). E6 and E8 are long: run them on a mini slot (may-phu).
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
SPEC=tests/e2e/settle.spec.ts
# A grep that matches no test still exits 0: ask for at least one passed test, in Playwright's words or in Vitest's.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E '^ +(Tests +)?[1-9][0-9]* passed' >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
pw() { passed npx playwright test "$SPEC" --reporter=list "$@"; }

case "${1:-}" in
  E1) pw --grep "cho ngan ngan (mo|chua dung|khong mo)( |$)" ;;
  E2) pw --grep "ngan (truot vao muon|mo khi khung tre)" ;;
  E3) E2E_CPU_THROTTLE=4 pw --grep "ngan (bam tre|truoc hydrate|khi chua co trang|da mo san)" ;;
  E5) pw --grep "bang (hien|chay muon|khong hien|chua dung|bi thay giua chung|trong toast)" ;;
  E6) bash _acceptance/cho-ngan-mo-xong-that/rang/tai.sh ;;
  E7) passed npx vitest run tools/e2e_templates/e2e-templates.test.ts --coverage.enabled=false --reporter=verbose ;;
  E8) bash _acceptance/cho-ngan-mo-xong-that/rang/tron-bo.sh ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
