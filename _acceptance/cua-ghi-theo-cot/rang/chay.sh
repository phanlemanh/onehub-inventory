#!/usr/bin/env bash
# Lệnh riêng của hồ sơ cua-ghi-theo-cot (hàng 9f). E-unit: bài thuần; E-db: bài cơ sở dữ liệu trên Postgres của dãy cot.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."
case "${1:-}" in
  unit) exec npx vitest run src/modules/identity/permission-table.test.ts src/modules/identity/permissions.test.ts --coverage.enabled=false --reporter=verbose ;;
  db) exec env DB_LANE="${DB_LANE:-cot}" DB_PORT="${DB_PORT:-5601}" npx vitest run -c vitest.db.config.ts tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts --reporter=verbose ;;
  *) echo "chay.sh: unit | db" >&2; exit 2 ;;
esac
