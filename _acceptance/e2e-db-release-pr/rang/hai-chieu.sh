#!/usr/bin/env bash
# Two-way measures of this record: the sound pass must exit 0 with its ok line, the break pass (--pha) must exit 1 with
# its pinned HONG line. Prints both outputs; exits 0 only when both hold.
#   bash _acceptance/e2e-db-release-pr/rang/hai-chieu.sh E2a|E2c|E2d|E7|E8|E9
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."
R=_acceptance/e2e-db-release-pr/rang

case "${1:-}" in
  E2a) cmd=(python3 _acceptance/e2e-db-narrow-on-pr/rang/doc-that.py); ok='AC-3 ok'; red='AC-3 HONG: design/screens/' ;;
  E2c) cmd=(node "$R/gitignore.mjs"); ok='AC-1 ok: .gitignore changes what Tailwind reads'; red='AC-1 HONG: .gitignore did not change what Tailwind reads' ;;
  E2d) cmd=(python3 "$R/repo-setup.py"); ok='PH-2 ok'; red='PH-2 HONG: ' ;;
  E7) cmd=(python3 "$R/same.py"); ok='PH-7 ok'; red='PH-7 HONG: ci.yml changes a line outside the agreed' ;;
  E8) cmd=(python3 "$R/do.py"); ok='PH-8 ok'; red="PH-8 HONG: release PR runs under main's list" ;;
  E9) cmd=(python3 "$R/bai-cu.py"); ok='PH-9 ok'; red='PH-9 HONG: removed from the old tests: expect(block).not.toMatch(/fetch-depth/);' ;;
  *)
    echo "hai-chieu.sh: give E2a, E2c, E2d, E7, E8 or E9" >&2
    exit 2
    ;;
esac

fail=0
if [ "$1" = E9 ]; then
  echo "== whole test file"
  npx vitest run tests/ci-yml-patch.test.ts --coverage.enabled=false 2>&1 | tail -5
  [ "${PIPESTATUS[0]}" -eq 0 ] || { echo "hai-chieu: the test file is red"; fail=1; }
fi

echo "== sound: ${cmd[*]}"
out=$("${cmd[@]}" 2>&1); st=$?
printf '%s\n' "$out"
if [ "$st" -ne 0 ] || ! grep -qF -- "$ok" <<<"$out"; then
  echo "hai-chieu: sound pass exit $st, want 0 with '$ok'"
  fail=1
fi

echo "== break: ${cmd[*]} --pha"
out=$("${cmd[@]}" --pha 2>&1); st=$?
printf '%s\n' "$out"
if [ "$st" -ne 1 ] || ! grep -qF -- "$red" <<<"$out"; then
  echo "hai-chieu: break pass exit $st, want 1 with '$red'"
  fail=1
fi

[ "$fail" -eq 0 ] && echo "hai-chieu $1: both ways hold"
exit "$fail"
