#!/usr/bin/env bash
# Commands of the record go-chu-khong-chon-nham, one per eval, run from the repository root.
# Usage: bash _acceptance/go-chu-khong-chon-nham/rang/chay.sh <don-vi|pha|trinh-duyet|co-so-du-lieu|bai-cu|anh> [more arguments]
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# The sample company is what a page without a database shows; only the group that names a database gets one.
export DATABASE_URL=
name="${1:-}"
shift || true
# This row's own Postgres unless told otherwise.
db() { DB_LANE="${DB_LANE:-gochu}" DB_PORT="${DB_PORT:-5665}" "$@"; }

case "$name" in
  don-vi) npx vitest run tests/go-chu-khong-chon-nham.test.tsx --coverage.enabled=false --reporter=verbose "$@" ;;
  pha) db node _acceptance/go-chu-khong-chon-nham/rang/pha.mjs "$@" ;;
  trinh-duyet) env -u GO_CHU_ANH npx playwright test tests/e2e/go-chu-khong-chon-nham.spec.ts --project=1024 --project=1440 \
    --retries=0 --reporter=list "$@" ;;
  co-so-du-lieu) db npx playwright test -c playwright.db.config.ts tests/e2e-db/go-chu-khong-chon-nham.spec.ts --project=1440 \
    --retries=0 --reporter=list "$@" ;;
  # Signed tests of editing on a cell and of the grid's keys, as they are.
  bai-cu)
    old="src/components/candidate/cell-editor.test.tsx src/modules/listings/ui/listing-cell-edit.test.tsx
      src/modules/listings/ui/attribute-cell-edit.test.tsx src/modules/company-config/ui/layer-cell-edit.test.tsx
      tests/sua-nhanh-tren-dien-thoai.test.tsx"
    # vitest says nothing of a name that matches no file, as long as another one does.
    for f in $old; do [ -f "$f" ] || { echo "no such test: $f" >&2; exit 2; }; done
    # shellcheck disable=SC2086
    npx vitest run $old --coverage.enabled=false --reporter=verbose
    npx playwright test tests/e2e/sua-tren-o.spec.ts tests/e2e/chuan-hoa-sua-o.spec.ts --project=1024 --project=1440 \
      --retries=0 --reporter=list "$@"
    npx playwright test tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts --project=360 --project=414 --retries=0 --reporter=list "$@"
    ;;
  # The pictures of the ui-check, taken at the graded commit.
  anh) env GO_CHU_ANH="$PWD/_acceptance/go-chu-khong-chon-nham/evidence" npx playwright test \
    tests/e2e/go-chu-khong-chon-nham.spec.ts --project=1440 --retries=0 --reporter=list -g "opened by F2" "$@" ;;
  *) echo "unknown group: $name" >&2; exit 2 ;;
esac
