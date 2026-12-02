#!/usr/bin/env bash
# The repository-wide commands three evals of dung-he-theo-figma run, kept in this record's folder so each eval names
# a file as its verifier (AGENTS.md, LENH-HO-SO: a record's own command lives under _acceptance/<slug>/).
# Usage: bash _acceptance/dung-he-theo-figma/rang/chay.sh E7|E9|E10   (from the repository root)
set -euo pipefail
case "${1:-}" in
  E7) exec make design-assembly ;;
  E9) exec npx vitest run tests/mau-trang-thai.test.ts --coverage.enabled=false --reporter=verbose ;;
  # Playwright clears its output folder when it starts; at the repository root (test-results/) that races the design
  # gate of E7, which walks the tree in the same round (S4 round 5: ENOENT on test-results). The output goes under
  # node_modules/, which the gate does not walk. The test itself is unchanged.
  E10) exec npx playwright test tests/e2e/chuan-hoa-mau.spec.ts --output node_modules/.cache/onehub-e2e/chuan-hoa-mau ;;
  *) echo "chay.sh: unknown eval '${1:-}' (E7, E9 or E10)" >&2; exit 2 ;;
esac
