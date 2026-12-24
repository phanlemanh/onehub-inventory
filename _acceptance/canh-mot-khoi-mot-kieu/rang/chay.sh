#!/usr/bin/env bash
# Commands of the record canh-mot-khoi-mot-kieu (row NQ-B), one per eval, run from the repository root.
# Usage: bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh <price|owner|message|typed|locked|header|dates|debt>
# header also needs a Postgres of this lane: DB_LANE and DB_PORT.
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=tests/mot-khoi-mot-kieu
vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
case "${1:-}" in
  price) vt "$T/price.test.tsx" tests/sua-nhanh-tren-dien-thoai.test.tsx ;;
  owner) vt "$T/owner.test.tsx" "$T/page.test.tsx" "$T/frame.test.tsx" "$T/contacts.test.tsx" src/modules/contacts/ui/owner-part.test.tsx ;;
  message) vt "$T/message.test.tsx" tests/chep-cho-khach-ngan.test.tsx tests/inventory-gui-link.test.tsx ;;
  typed) vt "$T/typed.test.ts" ;;
  locked) vt "$T/locked.test.ts" tests/ap-0312/nut-gui.test.tsx ;;
  header)
    vt "$T/head.test.ts"
    npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/mot-khoi-mot-kieu.spec.ts
    ;;
  dates) vt "$T/dates.test.ts" ;;
  debt) vt "$T/debt.test.ts" ;;
  *) echo "unknown group: ${1:-}" >&2; exit 2 ;;
esac
