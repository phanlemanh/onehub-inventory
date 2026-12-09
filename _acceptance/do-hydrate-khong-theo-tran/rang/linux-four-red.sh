#!/usr/bin/env bash
# AC-1, red side: on 47a61c12 (main after PR #161, before this fix) the same four tests must fail on the scroll-area
# probe. Green (exit 0) only when they fail with Received: "-1"; any other outcome is red.
set -uo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
out=$(bash "$HERE/linux-four.sh" 47a61c12 2>&1); code=$?
echo "$out"
if [ "$code" = 3 ]; then echo "linux-four-red: could not run"; exit 3; fi
if [ "$code" != 0 ] && echo "$out" | grep -q 'Received: "-1"' && echo "$out" | grep -q "4 failed"; then
  echo 'linux-four-red: 47a61c12 fails 4 tests with Received: "-1", as before the fix'
  exit 0
fi
echo "linux-four-red: 47a61c12 did not fail as the old probe does (exit $code)"
exit 1
