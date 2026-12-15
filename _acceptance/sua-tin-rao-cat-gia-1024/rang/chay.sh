#!/usr/bin/env bash
# Commands of the record sua-tin-rao-cat-gia-1024, one per eval, run from the repository root.
# Usage: bash _acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh <E1|E3|E4|E5|anh>
# Red when a run finds no case: a filter that picks nothing must not pass. Only `anh` takes pictures.
set -euo pipefail
cd "$(dirname "$0")/../../.."

BASE=d6a708b56
SPEC=tests/e2e/khung-luoi-3.spec.ts
OLD_E2E=tests/e2e/ho-so-du-thong-tin.spec.ts
OLD_UNIT=tests/ho-so-du-thong-tin.test.tsx

must_run() {
  local out status
  set +e
  out="$("$@" 2>&1)"
  status=$?
  set -e
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] || return "$status"
  if ! printf '%s\n' "$out" | grep -Eq '([1-9][0-9]* passed)|(Tests +[1-9][0-9]* passed)'; then
    echo "chay.sh: 0 ca chay" >&2
    return 1
  fi
}
# A blank DATABASE_URL (a space, which Next keeps and the config reads as absent) matches CI's browser runs.
pw() { must_run env DATABASE_URL=" " npx playwright test "$@" --workers=2 --reporter=list; }

# The block of the old AC-8 test: from its constant to the end of its describe.
old_block() { awk '/^const ONE_LINE_FROM = 414;/{on=1} on{print} on && /^}\);/{exit}' "$1"; }
# Red when a line of the old block (file $1) is missing from the new one (file $2).
kept() {
  [ -s "$1" ] || { echo "chay.sh: the old block is empty" >&2; return 1; }
  # Read diff's output first: under pipefail its exit 1 on a difference would hide what grep finds.
  local changes
  changes="$(diff "$1" "$2" || true)"
  if grep -q '^<' <<<"$changes"; then echo "chay.sh: an old test changed" >&2; return 1; fi
}
old_tests_kept() {
  local dir
  dir="$(mktemp -d)"
  trap 'rm -rf "$dir"' RETURN
  git show "$BASE:$SPEC" >"$dir/old.ts"
  old_block "$dir/old.ts" >"$dir/old.txt"
  old_block "$SPEC" >"$dir/new.txt"
  kept "$dir/old.txt" "$dir/new.txt"
  sed '5d' "$dir/new.txt" >"$dir/cut.txt"
  if kept "$dir/old.txt" "$dir/cut.txt" 2>/dev/null; then
    echo "chay.sh: the comparison misses a deleted line" >&2
    return 1
  fi
  git diff --quiet "$BASE" -- "$OLD_E2E" "$OLD_UNIT" || { echo "chay.sh: an old test changed" >&2; return 1; }
  echo "chay.sh: the old tests are kept"
}

case "${1:-}" in
  E1) pw "$SPEC" -g "LC-[12] · " ;;
  E3) pw "$SPEC" -g "LC-3 · " ;;
  E4) pw "$SPEC" -g "LC-4 · " ;;
  E5)
    old_tests_kept
    pw "$SPEC" -g "AC-8 · "
    pw "$OLD_E2E"
    must_run npx vitest run "$OLD_UNIT" --coverage.enabled=false --reporter=verbose
    ;;
  anh) LC_ANH="${2:-sau}" pw "$SPEC" -g "LC-anh · " ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
