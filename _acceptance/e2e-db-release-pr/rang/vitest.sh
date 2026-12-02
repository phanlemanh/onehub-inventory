#!/usr/bin/env bash
# The pinning tests of this record (tests/ci-yml-patch.test.ts), one block at a time, so the report names a command file
# as the verifier (precedent: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh).
#   bash _acceptance/e2e-db-release-pr/rang/vitest.sh PH-3   the describe blocks named «(PH-3)»
#   bash _acceptance/e2e-db-release-pr/rang/vitest.sh AC-2   the old blocks «(AC-2)» and this row's «(AC-2, PH-1)»
#   bash _acceptance/e2e-db-release-pr/rang/vitest.sh all    the whole file
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."
case "${1:-}" in
  AC-[0-9]* | PH-[0-9]*)
    exec npx vitest run tests/ci-yml-patch.test.ts -t "$1" --coverage.enabled=false --reporter=verbose
    ;;
  all) exec npx vitest run tests/ci-yml-patch.test.ts --coverage.enabled=false --reporter=verbose ;;
  *)
    echo "vitest.sh: give AC-<n>, PH-<n> or all" >&2
    exit 2
    ;;
esac
