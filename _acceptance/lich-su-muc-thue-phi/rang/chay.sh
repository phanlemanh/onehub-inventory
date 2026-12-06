#!/usr/bin/env bash
# Commands of the record lich-su-muc-thue-phi (row 19b), one per eval id. Run from the repo root.
# Database cases use lane L's Postgres (batch studio, rule 5): DB_LANE=l, DB_PORT=5585 unless the caller sets them.
set -euo pipefail
export DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"
unit() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }
case "${1:-}" in
  E1) unit src/modules/company-config/fee-version.test.ts ;;
  E2|E3|E7|E9-db) db tests/db/lich-su-muc-thue-phi.db.test.ts ;;
  E5|E6) unit src/modules/company-config/ui/fee-versions-part.test.tsx src/modules/listings/ui/net-to-seller-line.test.tsx tests/lich-su-muc-thue-phi-dong.test.ts ;;
  E4) npx playwright test -c playwright.db.config.ts tests/e2e-db/lich-su-muc-thue-phi.spec.ts ;;
  E8) bash db/scripts/cach-ly.sh ;;
  E9) unit tests/lich-su-muc-thue-phi-ranh-gioi.test.ts ;;
  E10) unit tests/lich-su-muc-thue-phi-ontology.test.ts ;;
  *) echo "chay.sh: unknown eval id «${1:-}»" >&2; exit 2 ;;
esac
