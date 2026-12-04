#!/usr/bin/env bash
# E2 (AC-2): length ceiling of the wiki entry page. A single vitest file run under the repo-wide coverage gate
# always fails the 80% threshold, so this run turns coverage off; the four cases and their pinned messages
# live in tests/wiki-lint-index-length.test.ts.
# Like the other probes of this record, the tree root comes from this file's place (three levels up from rang/), or
# from --root <dir> for a broken copy, and the probe prints the root it measured.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
root="$(cd "$here/../../.." && pwd -P)"
if [ "${1:-}" = "--root" ]; then
  root="$(cd "${2:?--root needs a folder}" && pwd -P)"
fi
echo "e2: root $root"
cd "$root"
if ! npx vitest run tests/wiki-lint-index-length.test.ts --coverage.enabled=false --reporter=verbose; then
  echo "e2: tests/wiki-lint-index-length.test.ts failed"
  exit 1
fi
echo "e2: tests/wiki-lint-index-length.test.ts passed"
