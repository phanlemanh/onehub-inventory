#!/usr/bin/env bash
# Commands of the record english-query-words-12b, one per eval, run from the repository root.
# Usage: bash _acceptance/english-query-words-12b/rang/chay.sh <E-id>
# E1 calls the signed scan of english-query-words as it is; it is not copied here.
set -euo pipefail
cd "$(dirname "$0")/../../.."

case "${1:-}" in
  E1) node _acceptance/english-query-words/rang/query-words.mjs --root . ;;
  E3) node _acceptance/english-query-words-12b/rang/doc-tach-khoa.mjs --root . ;;
  E2) npx vitest run tests/them-can-tren-luoi.test.ts --coverage.enabled=false --reporter=verbose ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
