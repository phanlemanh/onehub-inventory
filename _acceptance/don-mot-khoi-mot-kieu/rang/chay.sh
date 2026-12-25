#!/usr/bin/env bash
# Commands of the record don-mot-khoi-mot-kieu (row NQ-C), one per eval, run from the repository root.
# Usage: bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh <choice|e2e-look|sent|pending|call|draft|dates|words|waiting|old|old-db>
# e2e-look, pending, call, draft, waiting, dates, old and old-db also need a Postgres of this lane: DB_LANE and DB_PORT.
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=tests/don-mot-kieu
vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
# The cases of one group in the browser: one server for the whole group. NQC_PICTURES compares with the pictures of
# base.txt, which were taken on this kind of machine only.
web() {
  NQC_PICTURES=1 npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/don-mot-kieu.spec.ts --grep "$1"
}
case "${1:-}" in
  choice) vt "$T/choice.test.tsx" "$T/choice-scan.test.ts" ;;
  e2e-look) web "look · " ;;
  sent) vt "$T/sent.test.tsx" tests/sent-page.test.tsx tests/sent.test.tsx ;;
  pending)
    vt "$T/pending.test.tsx" "$T/pending-address.test.ts"
    web "pending · "
    ;;
  call)
    vt "$T/call.test.tsx" "$T/call-today.test.tsx"
    npx vitest run --config vitest.db.config.ts tests/db/don-mot-kieu-goi.db.test.ts --reporter=verbose
    web "call · "
    npx playwright test tests/e2e/nut-luu-dung-cho.spec.ts
    ;;
  draft)
    vt "$T/draft.test.tsx" "$T/draft-words.test.ts"
    web "draft · "
    ;;
  dates)
    vt "$T/dates.test.tsx" tests/mot-khoi-mot-kieu
    npx vitest run --config vitest.db.config.ts tests/db/don-mot-kieu.db.test.ts --reporter=verbose
    ;;
  words) vt "$T/words.test.tsx" ;;
  waiting)
    vt "$T/waiting.test.tsx"
    web "waiting · "
    ;;
  old) node _acceptance/don-mot-khoi-mot-kieu/rang/old-tests.mjs ;;
  old-db) npx playwright test -c playwright.db.config.ts ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
