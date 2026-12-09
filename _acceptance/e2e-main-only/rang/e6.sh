#!/usr/bin/env bash
# E6: the pinned tests of the CI workflow (tests/ci-yml-patch.test.ts), run through a script of this record so the
# evidence report names a verifier file.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
exec npx vitest run tests/ci-yml-patch.test.ts --coverage.enabled=false --reporter=verbose
