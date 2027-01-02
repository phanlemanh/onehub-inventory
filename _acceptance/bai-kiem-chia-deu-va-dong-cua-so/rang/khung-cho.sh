#!/usr/bin/env bash
# E7: the shared wait of the browser tests while the page's loading frame stands, at 1440.
# Green only when the five tests passed: a skipped test, or fewer of them, is red.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
export NO_COLOR=1
unset FORCE_COLOR
out="$(npx playwright test tests/e2e/cho-khung-cho-bien-mat.spec.ts --project=1440 --workers=1 --reporter=list 2>&1)"
code=$?
printf '%s\n' "$out" | grep -v WebServer
if [ "$code" -ne 0 ] || ! printf '%s\n' "$out" | grep -Eq '^ +5 passed'; then
  echo "khung-cho.sh: HONG (exit $code)"
  exit 1
fi
echo "khung-cho.sh: ok, 5 passed"
