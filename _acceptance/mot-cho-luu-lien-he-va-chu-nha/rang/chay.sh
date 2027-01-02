#!/usr/bin/env bash
# Commands of the record mot-cho-luu-lien-he-va-chu-nha, one per eval, run from the repository root.
# Usage: bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh <owner|contacts|web|shots|old>
# Nothing here needs a database; web and shots start their own dev server on the sample company.
set -euo pipefail
cd "$(dirname "$0")/../../.."
HERE=_acceptance/mot-cho-luu-lien-he-va-chu-nha/rang
RUNS="$PWD/.acceptance-runs/mot-cho-luu-lien-he-va-chu-nha"
# Every test file must be there: vitest leaves out a path that is not and still exits 0 while another one matches.
need() {
  local f
  for f in "$@"; do
    [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }
  done
}
vt() { need "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
# No --reporter: it would take the place of the watcher that finds a page drawn twice.
web() {
  need tests/e2e/mot-cho-luu.spec.ts
  npx playwright test --project=1440 --project=360 tests/e2e/mot-cho-luu.spec.ts "$@"
}
case "${1:-}" in
  owner) vt tests/mot-cho-luu/owner.test.tsx tests/mot-khoi-mot-kieu/owner.test.tsx src/modules/contacts/ui/owner-part.test.tsx ;;
  contacts) vt tests/mot-cho-luu/contacts.test.tsx tests/mot-khoi-mot-kieu/contacts.test.tsx tests/contacts-screen-ui.test.tsx tests/mot-khoi-mot-kieu/typed.test.ts ;;
  web) web --grep-invert "shots · " ;;
  shots)
    export NQF_SHOTS="${NQF_SHOTS:-$RUNS/anh-e4}"
    mkdir -p "$NQF_SHOTS"
    web --grep "shots · "
    ls -l "$NQF_SHOTS"
    ;;
  old)
    # First the comparison with the base, then the tests themselves.
    node "$HERE/old-cases.mjs"
    files=()
    while IFS= read -r f; do files+=("$f"); done < <(node "$HERE/old-cases.mjs" --files)
    vt "${files[@]}"
    ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
