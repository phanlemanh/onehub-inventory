#!/usr/bin/env bash
# Grading commands of proof-gate-0023-timeout, one case per eval id.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# The base is where the branch left main, so a later merge of main into the branch does not widen the diff.
BASE=$(git merge-base HEAD origin/main)
TEP=tools/proof_gate/proof-gate-0023.test.ts
CA="sổ của kho thật đọc được"
case "${1:-}" in
  E1) npx vitest run "$TEP" --coverage.enabled=false --reporter=verbose ;;
  E2) node _acceptance/proof-gate-0023-timeout/rang/do.mjs --base "$BASE" ;;
  E3) node _acceptance/proof-gate-0023-timeout/rang/do.mjs --base "$BASE" --hai-chieu ;;
  E4)
    # The shared limit forced down to 100 ms: the case on the branch head must pass on its own budget, and the
    # same case from the base (no budget of its own) must time out. The base copy sits next to the test file so
    # its ROOT resolves the same way, and is removed on exit.
    CU=tools/proof_gate/proof-gate-0023.e4-base.test.ts
    trap 'rm -f "$CU"' EXIT
    git show "$BASE:$TEP" > "$CU"
    set +e
    dau=$(npx vitest run "$TEP" -t "$CA" --testTimeout=100 --coverage.enabled=false 2>&1); m_dau=$?
    goc=$(npx vitest run "$CU" -t "$CA" --testTimeout=100 --coverage.enabled=false 2>&1); m_goc=$?
    set -e
    ok=1
    if [ "$m_dau" -eq 0 ] && grep -q "1 passed" <<<"$dau"; then echo "e4: head green under a 100 ms shared limit"
    else echo "e4: head NOT green under a 100 ms shared limit (exit $m_dau)"; echo "$dau" | tail -20; ok=0; fi
    if [ "$m_goc" -ne 0 ] && grep -q "Test timed out in 100ms" <<<"$goc"; then echo "e4: base red: Test timed out in 100ms"
    else echo "e4: base NOT red with a timeout (exit $m_goc)"; echo "$goc" | tail -20; ok=0; fi
    [ "$ok" = 1 ] ;;
  *) echo "usage: chay.sh E1..E4" >&2; exit 2 ;;
esac
