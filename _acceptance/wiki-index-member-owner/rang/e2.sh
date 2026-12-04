#!/usr/bin/env bash
# E2 (AC-2): length ceiling of the wiki entry page. A single vitest file run under the repo-wide coverage gate
# always fails the 80% threshold, so this run turns coverage off; the four cases and their pinned messages
# live in tests/wiki-lint-index-length.test.ts.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
exec npx vitest run tests/wiki-lint-index-length.test.ts --coverage.enabled=false --reporter=verbose
