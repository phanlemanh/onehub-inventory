#!/usr/bin/env bash
# Commands of the record mo-khoa-gui-khong-trung-nut, one per eval, run from the repository root.
# Usage: bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh <E1|E2|E3|E4|E7|E8|E9|anh>
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# The sample company is what a page without a database shows.
export DATABASE_URL=
slug=mo-khoa-gui-khong-trung-nut
spec=tests/e2e/mo-khoa-cho-bam.spec.ts
case "${1:-}" in
  E1) env -u MO_KHOA_ANH npx playwright test "$spec" --project=360 --retries=0 --reporter=list ;;
  E2) npx vitest run tests/form-dialog.test.tsx src/modules/messaging/ui/inbox/unlock.test.tsx \
    --coverage.enabled=false --reporter=verbose ;;
  E3) node "_acceptance/$slug/rang/pha.mjs" don-vi ;;
  E4) node "_acceptance/$slug/rang/pha.mjs" trinh-duyet ;;
  E7) npx playwright test tests/e2e/hop-thu.spec.ts --project=360 --project=414 --retries=0 --reporter=list ;;
  # A lock that comes back while the dialog is open: right as the code stands, and red with the code of before.
  E8)
    npx vitest run src/modules/messaging/ui/inbox/unlock.test.tsx -t "locked once more meanwhile" \
      --coverage.enabled=false --reporter=verbose
    node "_acceptance/$slug/rang/pha.mjs" khoa-lai
    ;;
  # What the doors answer, and what the message frame holds, with real owners in a Postgres of its own.
  E9)
    export DB_LANE=zkhung DB_PORT=5729
    trap 'make db-down DB_LANE=$DB_LANE' EXIT
    make db-up DB_LANE=$DB_LANE DB_PORT=$DB_PORT
    npx vitest run -c vitest.db.config.ts tests/db/giao-cua-tra-loi.db.test.ts -t "no door gives a whole number"
    node "_acceptance/$slug/rang/pha.mjs" may-chu
    npx playwright test -c playwright.db.config.ts --project=1440 --retries=0 --reporter=list \
      tests/e2e-db/giao-quyen.spec.ts -g "người gửi thấy kết cục của tin mình"
    ;;
  # The pictures of the ui-check, taken at the graded commit.
  anh)
    mkdir -p "_acceptance/$slug/evidence"
    MO_KHOA_ANH="$PWD/_acceptance/$slug/evidence" npx playwright test "$spec" --project=360 --retries=0 --reporter=list -g "picture"
    ;;
  *) echo "unknown measure: ${1:-}" >&2; exit 2 ;;
esac
