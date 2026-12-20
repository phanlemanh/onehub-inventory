#!/usr/bin/env bash
# Commands of the record sua-tin-rao-cat-gia-1024, one per eval, run from the repository root.
# Usage: bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh <E1|E3|E4|E5|anh>
# Red when a run passes another number of cases than written here: a case skipped or dropped must not pass in silence.
# Only `anh` takes pictures.
set -euo pipefail
cd "$(dirname "$0")/../../.."

BASE=9eaa0e04e
SPEC=tests/e2e/khung-luoi-3.spec.ts
OLD_E2E=tests/e2e/ho-so-du-thong-tin.spec.ts
OLD_UNIT=tests/ho-so-du-thong-tin.test.tsx
KEPT_UNIT=tests/cac-lan-chao-giu-nguyen.test.tsx
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# Red unless the output ($2) says exactly $1 cases passed, in Playwright's words or Vitest's.
passed() {
  local got
  got="$(sed -E $'s/\x1b\\[[0-9;]*m//g' <<<"$2" | sed -nE 's/^ *(Tests +)?([0-9]+) passed.*/\2/p' | paste -sd, -)"
  [ "$got" = "$1" ] || { echo "chay.sh: ${got:-0} cases passed, wanted $1" >&2; return 1; }
}
must_run() {
  local want="$1" out status
  shift
  set +e
  out="$("$@" 2>&1)"
  status=$?
  set -e
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] || return "$status"
  passed "$want" "$out"
}
# The count must see a skipped case, or it proves nothing.
count_sees_a_skip() {
  passed 2 $'  12 skipped\n  2 passed (9s)'
  passed 12 $' Test Files  1 passed (1)\n      Tests  12 passed (12)'
  if passed 2 $'  13 skipped\n  1 passed (9s)' 2>/dev/null; then echo "chay.sh: the count misses a skipped case" >&2; return 1; fi
  if passed 12 $'      Tests  11 passed | 1 skipped (12)' 2>/dev/null; then echo "chay.sh: the count misses a skipped case" >&2; return 1; fi
}
# A blank DATABASE_URL (a space, which Next keeps and the config reads as absent) matches CI's browser runs.
pw() { local want="$1"; shift; must_run "$want" env DATABASE_URL=" " npx playwright test "$@" --workers=2 --reporter=list; }

# Red when a line of the old file ($1) is missing from the new one ($2).
kept() {
  [ -s "$1" ] || { echo "chay.sh: the old file is empty" >&2; return 1; }
  # Read diff's output first: under pipefail its exit 1 on a difference would hide what grep finds.
  local changes
  changes="$(diff "$1" "$2" || true)"
  if grep -q '^<' <<<"$changes"; then echo "chay.sh: an old test changed" >&2; return 1; fi
}
old_tests_kept() {
  # The whole file, shared helpers included, but for the one import the new tests widen.
  git show "$BASE:$SPEC" | grep -vF 'import { pageReady, suaTrang } from "./sua-trang";' >"$WORK/old.ts"
  kept "$WORK/old.ts" "$SPEC"
  grep -vF 'function assertCount(' "$SPEC" >"$WORK/cut.ts"
  if kept "$WORK/old.ts" "$WORK/cut.ts" 2>/dev/null; then
    echo "chay.sh: the comparison misses a deleted line" >&2
    return 1
  fi
  git diff --quiet "$BASE" -- "$OLD_E2E" "$OLD_UNIT" || { echo "chay.sh: an old test changed" >&2; return 1; }
  echo "chay.sh: the old tests are kept"
}

count_sees_a_skip
case "${1:-}" in
  E1) pw 4 "$SPEC" -g "LC-[12] · " ;;
  E3) pw 2 "$SPEC" -g "LC-3 · " ;;
  E4) pw 2 "$SPEC" -g "LC-4 · " ;;
  E5)
    old_tests_kept
    pw 2 "$SPEC" -g "AC-8 · "
    pw 17 "$OLD_E2E"
    must_run 12 npx vitest run "$OLD_UNIT" --coverage.enabled=false --reporter=verbose
    must_run 7 npx vitest run "$KEPT_UNIT" --coverage.enabled=false --reporter=verbose
    ;;
  anh) LC_ANH="${2:-sau}" pw 1 "$SPEC" -g "LC-anh · " ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
