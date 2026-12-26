#!/usr/bin/env bash
# Commands of the record canh-mot-khoi-mot-kieu (row NQ-B), one per eval, run from the repository root.
# Usage: bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh <price|owner|message|e2e|typed|locked|header|dates|debt|repaired|old>
# The sample screens of tests/e2e draw their sample data only without a database: an address in .env.local would turn them
# into the sign-in page, so e2e and old empty DATABASE_URL for them.
# header, repaired and old also need a Postgres of this lane, started first: DB_LANE=nqb, DB_PORT=5567 unless the caller sets them.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-nqb}" DB_PORT="${DB_PORT:-5567}"
T=tests/mot-khoi-mot-kieu
RANG=_acceptance/canh-mot-khoi-mot-kieu/rang
# vitest and playwright leave out, without a word, a named file that is not there while another one is.
have() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "named test file is not there: $f" >&2; exit 3; }; done
}
vt() { have "$@"; npx vitest run "$@" --coverage.enabled=false --reporter=verbose --silent=false; }
case "${1:-}" in
  price) vt "$T/price.test.tsx" tests/sua-nhanh-tren-dien-thoai.test.tsx ;;
  owner) vt "$T/owner.test.tsx" "$T/page.test.tsx" "$T/frame.test.tsx" "$T/contacts.test.tsx" "$T/cells.test.tsx" "$T/today.test.tsx" "$T/saving.test.tsx" "$T/undo.test.tsx" src/modules/contacts/ui/owner-part.test.tsx ;;
  message) vt "$T/message.test.tsx" tests/chep-cho-khach-ngan.test.tsx tests/inventory-gui-link.test.tsx ;;
  e2e)
    have tests/e2e/mot-khoi-mot-kieu.spec.ts
    DATABASE_URL= npx playwright test --project=360 --project=414 --project=1440 --reporter=list tests/e2e/mot-khoi-mot-kieu.spec.ts
    ;;
  typed) vt "$T/typed.test.ts" ;;
  locked) vt "$T/locked.test.ts" tests/ap-0312/nut-gui.test.tsx ;;
  header)
    have tests/e2e-db/mot-khoi-mot-kieu.spec.ts
    vt "$T/head.test.ts"
    npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/mot-khoi-mot-kieu.spec.ts
    ;;
  dates) vt "$T/dates.test.ts" ;;
  debt) vt "$T/debt.test.ts" ;;
  repaired)
    # AC-11: the eleven rows of the owner's table, on the drawn pages; row 7 also on Postgres. Then the second press of a
    # double click: on the drawn boxes, and with a real mouse on the erase of a person.
    have tests/db/du-an-cho-khop.db.test.ts tests/e2e-db/xoa-bam-dup.spec.ts tests/e2e-db/cham-dup-muc-loc.spec.ts
    vt "$T/saving.test.tsx" "$T/owner.test.tsx" "$T/undo.test.tsx" "$T/contacts.test.tsx" "$T/cells.test.tsx" "$T/page.test.tsx" \
      "$T/free.test.ts" "$T/press.test.tsx" "$T/nested.test.tsx" "$T/layer-press.test.tsx" "$T/renumbered.test.tsx" \
      src/modules/contacts/ui/person-slots.test.tsx \
      src/components/candidate/late-answer.test.tsx tests/form-dialog.test.tsx
    npx vitest run -c vitest.db.config.ts tests/db/du-an-cho-khop.db.test.ts -t "AC-5|NQ-B" --coverage.enabled=false --reporter=verbose
    npx playwright test -c playwright.db.config.ts --project=360 --project=414 --project=1440 --reporter=list tests/e2e-db/xoa-bam-dup.spec.ts
    npx playwright test -c playwright.db.config.ts --project=360 --project=414 --reporter=list tests/e2e-db/cham-dup-muc-loc.spec.ts
    ;;
  old)
    # The fourteen signed files of E12, then the count of what this row changed in the tests that were there before it.
    have tests/e2e/{sua-nhanh-tren-dien-thoai,so-chu-nha,sua-go-xoa-du-lieu,chep-cho-khach}.spec.ts \
      tests/e2e-db/{khung-luoi-3,sua-go-xoa-du-lieu,gui-link,so-chu-nha}.spec.ts
    node "$RANG/old-tests.mjs" --red
    node "$RANG/old-tests.mjs"
    vt tests/sua-nhanh-tren-dien-thoai.test.tsx src/modules/contacts/ui/owner-part.test.tsx tests/chep-cho-khach-ngan.test.tsx \
      tests/inventory-gui-link.test.tsx tests/ngan-goi-hoi-truoc-khi-bo.test.tsx tests/ap-0312/bo-thay-doi.test.tsx
    DATABASE_URL= npx playwright test --reporter=list tests/e2e/{sua-nhanh-tren-dien-thoai,so-chu-nha,sua-go-xoa-du-lieu,chep-cho-khach}.spec.ts
    npx playwright test -c playwright.db.config.ts --reporter=list \
      tests/e2e-db/{khung-luoi-3,sua-go-xoa-du-lieu,gui-link,so-chu-nha}.spec.ts
    ;;
  *) echo "unknown group: ${1:-}" >&2; exit 2 ;;
esac
