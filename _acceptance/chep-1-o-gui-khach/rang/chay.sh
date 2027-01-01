#!/usr/bin/env bash
# The grading commands of chep-1-o-gui-khach, by the id of the eval. A measure that needs a Postgres starts its own and removes it,
# unless DB_LANE and DB_PORT name one that already runs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# Blank, not unset: a program started in a tree with a .env file would read the address from there.
export DATABASE_URL="" MIGRATE_DATABASE_URL=""
R=_acceptance/chep-1-o-gui-khach/rang
# The head of the branch of row ZL-8 this row stands on: signed, with the stack that enters main before it.
BASE=ede2bfb00afcbfe513a0867c2acb74d9e090d8e3

postgres() { # lane, port
  if [ -n "${DB_LANE:-}" ] && [ -n "${DB_PORT:-}" ]; then return 0; fi
  export DB_LANE="$1" DB_PORT="$2"
  trap 'make db-down >/dev/null 2>&1 || true' EXIT
  make db-up
}
vt() { npx vitest run --coverage.enabled=false --silent=false "$@"; }

case "${1:-}" in
  E1)
    postgres chep-1 5861
    npx vitest run -c vitest.db.config.ts tests/db/chep-1.db.test.ts
    node "$R/pha.mjs" server-building-not-asked server-project-not-asked server-area-not-asked server-rooms-not-asked
    ;;
  E3)
    vt tests/chep-1-chan-o.test.ts
    node "$R/pha.mjs"
    ;;
  E4)
    vt tests/chep-1-bao-nguoi-gui.test.tsx
    node "$R/pha.mjs" copy-not-told message-not-told card-not-told card-note-scrolls newer-text-not-told page-not-told label-kept \
      number-handed-to-page copy-of-all-without-units
    ;;
  E5)
    postgres chep-1 5861
    # One scene of each, drawn at the four widths inside the test.
    for spec in chep-1 chep-1-the; do
      npx playwright test -c playwright.db.config.ts --project=1440 "tests/e2e-db/$spec.spec.ts"
    done
    ;;
  E6)
    git diff --quiet "$BASE" HEAD -- src/modules/sharing/sample.ts "src/app/(app)/inventory-sample-data.ts" ||
      echo "note: the sample company changed after the record was taken"
    vt tests/chep-1-chu-truoc.test.ts tests/chep-cho-khach-luat-an.test.ts tests/do-dau-ra-trang-khach.test.ts
    ;;
  E8)
    # The two files of the rule stand byte for byte as before this row, and the mark of the paid reading still fits them.
    git diff --exit-code "$BASE" HEAD -- src/modules/imports/redact.ts src/modules/imports/unicode-numerals.ts
    vt tests/goi-y-tra-loi-dau.test.ts
    ;;
  E10)
    postgres chep-1 5861
    npx vitest run -c vitest.db.config.ts tests/db/chep-1-gui.db.test.ts
    node "$R/pha.mjs" server-send-not-named server-old-text-taken server-old-card-taken server-old-card-again
    ;;
  *)
    echo "usage: chay.sh E1|E3|E4|E5|E6|E8|E10" >&2
    exit 2
    ;;
esac
