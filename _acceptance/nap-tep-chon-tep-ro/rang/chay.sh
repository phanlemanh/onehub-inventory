#!/usr/bin/env bash
# Commands of the record nap-tep-chon-tep-ro (row NT-P), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-chon-tep-ro/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "${1:-}" in
  E1) vt tests/nap-tep-chon-tep-ro.test.ts ;;
  E2) vt tests/nap-tep-chon-tep-ro-man.test.tsx ;;
  E3) npx playwright test tests/e2e/nap-tep-chon-tep-ro.spec.ts --project=1024 --project=1440 --reporter=list ;;
  # The pictures E4 reads, taken at the graded commit (1440, light).
  anh) NAP_TEP_ANH=1 npx playwright test tests/e2e/nap-tep-chon-tep-ro.spec.ts --project=1440 -g "pictures for E4" --reporter=list ;;
  # Every screen test of the import screen the row found, by the names E5 promises, less this row's own test (round 1
  # found a hand list of three): the list is read from the tree at run time, so a test added later is run too.
  E5) old=$(ls tests/nhap-*-man.test.tsx tests/nap-tep-*-man.test.tsx | grep -v '/nap-tep-chon-tep-ro-man\.test\.tsx$')
      [ -n "$old" ] || { echo "no screen test of the import screen found" >&2; exit 1; }
      echo "E5 runs $(echo "$old" | wc -l | tr -d ' ') screen tests:" $old
      # shellcheck disable=SC2086
      vt $old ;;
  # Round 3 (G-1912-302, after CI of PR #394 caught CI-a and CI-b that the grading did not): the import screen's
  # signed-in browser tests and the button keeper, on this lane's Postgres (lane q unless DB_PORT and CI_DB_CONTAINER
  # say otherwise), prepared the way `make ci-db` prepares it.
  E8) export DB_PORT="${DB_PORT:-5617}" CI_DB_CONTAINER="${CI_DB_CONTAINER:-onehub-inventory-db-q}"
      bash db/scripts/ci-db.sh chuan-bi
      export PGPASSWORD=local-only DB_LANE="${DB_LANE:-ci}"
      psql_cmd="docker exec -i -e PGPASSWORD=local-only $CI_DB_CONTAINER psql -h 127.0.0.1 -p 5432"
      export PSQL="$psql_cmd -U postgres" PSQL_LOGIN="$psql_cmd -U quy_hang_login"
      files=$(ls tests/e2e-db/nhap-*.spec.ts tests/e2e-db/nap-tep-*.spec.ts tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts)
      echo "E8 runs $(echo "$files" | wc -l | tr -d ' ') import screen files at 1024 and 1440, and the button keeper:" $files
      # shellcheck disable=SC2086
      npx playwright test -c playwright.db.config.ts --project=1024 --project=1440 $files --reporter=list
      npx playwright test -c playwright.db.config.ts --project=vai-1024 --project=vai-1440 tests/e2e-db/may-giu-nut.spec.ts --reporter=list ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
