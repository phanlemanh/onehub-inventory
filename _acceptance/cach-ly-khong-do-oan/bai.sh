#!/usr/bin/env bash
# The six measures of the record cach-ly-khong-do-oan that are one named case of a vitest file each (evals.yaml E1, E2,
# E4 to E7), run from the repository root: bash _acceptance/cach-ly-khong-do-oan/bai.sh <id>. The report names this file
# as what ran, which it cannot do for a bare vitest command. E4 to E7 use the lane's Postgres (DB_LANE, DB_PORT).
set -euo pipefail
cd "$(dirname "$0")/../.."
bo_chay() { exec npx vitest run tests/cach-ly-so-ca.test.ts --coverage.enabled=false --reporter=verbose -t "$1"; }
ban_mau() {
  export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}"
  exec npx vitest run -c vitest.db.config.ts tests/db/cach-ly-ban-mau.db.test.ts --reporter=verbose -t "$1"
}
case "${1:-}" in
  E1) bo_chay "a listed case is never called unlisted" ;;
  E2) bo_chay "an unlisted case is still named" ;;
  E4) ban_mau "applies each migration twice" ;;
  E5) ban_mau "template differs" ;;
  E6) ban_mau "database level" ;;
  E7) ban_mau "a migration that fails" ;;
  *)
    echo "usage: bai.sh E1|E2|E4|E5|E6|E7" >&2
    exit 2
    ;;
esac
