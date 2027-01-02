#!/usr/bin/env bash
# The grading commands of nap-tep-cot-la-cho-bam-giu, by name. Each measure that needs a Postgres starts its own and removes it,
# unless DB_LANE and DB_PORT name one that already runs. `anh` takes the pictures of the ui-check, once, before a round: a
# grading run never rewrites them.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# Blank, not unset: a program started in a tree with a .env file would read the address from there.
export DATABASE_URL="" MIGRATE_DATABASE_URL=""
R=_acceptance/nap-tep-cot-la-cho-bam-giu/rang

postgres() { # lane, port
  if [ -n "${DB_LANE:-}" ] && [ -n "${DB_PORT:-}" ]; then return 0; fi
  export DB_LANE="$1" DB_PORT="$2"
  trap 'make db-down >/dev/null 2>&1 || true' EXIT
  make db-up
}
vt() { npx vitest run --coverage.enabled=false "$@"; }
# No --reporter here: on the command line it takes the place of the config's own list, and the hydration guard is in it.
trang() { npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-cot-la.spec.ts --project=1024 --project=1440 --retries=0 "$@"; }

case "${1:-}" in
  luat) vt tests/nap-tep-cot-la.test.ts tests/nap-tep-cot-la-so-main.test.ts tests/nap-tep-cot-la-kieu-main.test.ts ;;
  tep-mau) vt tests/nap-tep-cot-la-tep-mau.test.ts ;;
  loi-luat) vt tests/nap-tep-cot-la-loi-luat.test.ts ;;
  man) vt tests/nap-tep-cot-la-man.test.tsx tests/nap-tep-ai-man.test.tsx tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx ;;
  # The rules first: E8 claims the 1,100 pairs and threes of names there, which no Postgres case walks.
  may-chu) bash "$R/chay.sh" luat; postgres cla-mc 5776; npx vitest run -c vitest.db.config.ts tests/db/nap-tep-cot-la.db.test.ts tests/db/nap-tep-cot-la-nho.db.test.ts tests/db/nap-tep-cot-la-loi-cu.db.test.ts ;;
  trinh-duyet) postgres cla-td 5777; trang -g "cot la" ;;
  anh) postgres cla-an 5778; COT_LA_ANH=1 trang -g "anh cot la" ;;
  pha-don-vi) node "$R/pha.mjs" don-vi ;;
  pha-may-chu) postgres cla-pm 5779; node "$R/pha.mjs" may-chu ;;
  *) echo "usage: chay.sh luat | tep-mau | loi-luat | man | may-chu | trinh-duyet | anh | pha-don-vi | pha-may-chu" >&2; exit 2 ;;
esac
