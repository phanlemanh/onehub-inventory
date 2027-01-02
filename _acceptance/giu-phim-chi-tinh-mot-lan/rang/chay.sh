#!/usr/bin/env bash
# Commands of the record giu-phim-chi-tinh-mot-lan, one per eval, run from the repository root.
# Usage: bash _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh <owner|contacts|web|old>
# Nothing here needs a database; web starts its own dev server on the sample company.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# The signed row this one stands on (NQ-F): its tests and those before it stay word for word.
BASE=1fa8015b50a989d50dc380803bf6508ddf235ecf
OLD=(tests/mot-cho-luu tests/mot-khoi-mot-kieu src/modules/contacts/ui/owner-part.test.tsx)
# Every test file must be there: vitest leaves out a path that is not and still exits 0 while another one matches.
need() {
  local f
  for f in "$@"; do
    [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }
  done
}
vt() { need "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
case "${1:-}" in
  owner) vt tests/giu-phim/owner.test.tsx ;;
  contacts) vt tests/giu-phim/contacts.test.tsx ;;
  # No --reporter: it would take the place of the watcher that finds a page drawn twice.
  web) need tests/e2e/giu-phim.spec.ts; npx playwright test --project=1440 tests/e2e/giu-phim.spec.ts ;;
  old)
    git diff --quiet "$BASE" -- "${OLD[@]}" || { echo "an old test was changed" >&2; git diff --stat "$BASE" -- "${OLD[@]}" >&2; exit 1; }
    vt "${OLD[@]}"
    ;;
  *) echo "unknown group: ${1:-}" >&2; exit 2 ;;
esac
