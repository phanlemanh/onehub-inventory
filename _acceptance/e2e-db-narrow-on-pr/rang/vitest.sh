#!/usr/bin/env bash
# The pinning tests of this record (tests/ci-yml-patch.test.ts), one acceptance criterion at a time, so the report names
# a command file as the verifier (precedent: e2e-main-only rang/e6.sh).
#   bash _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh AC-1   the describe blocks named «(AC-1)»
#   bash _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh all    the whole file
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."
case "${1:-}" in
  AC-[0-9]*) exec npx vitest run tests/ci-yml-patch.test.ts -t "$1" --coverage.enabled=false --reporter=verbose ;;
  all) exec npx vitest run tests/ci-yml-patch.test.ts --coverage.enabled=false --reporter=verbose ;;
  *)
    echo "vitest.sh: give AC-<n> or all" >&2
    exit 2
    ;;
esac
