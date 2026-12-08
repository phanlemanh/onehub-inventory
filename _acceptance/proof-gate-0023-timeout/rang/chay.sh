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
    # The shared limit forced down to 100 ms: the case from the branch head must pass on its own budget, and the same
    # case from the base (no budget of its own) must time out. Both copies go to the run folder (outside the tree that
    # lint, format and the test suite read), with the same one-line ROOT change so they still read this repository;
    # the copies then differ only in the budget line, which the script checks before running them.
    E4="$(pwd)/.acceptance-runs/proof-gate-0023-timeout/e4"
    rm -rf "$E4" && mkdir -p "$E4"
    ROOT_ABS=$(pwd)
    ROOT_LINE='const ROOT = fileURLToPath(new URL("../..", import.meta.url));'
    for ben in dau goc; do
      if [ "$ben" = dau ]; then git show "HEAD:$TEP"; else git show "$BASE:$TEP"; fi \
        | ROOT_ABS="$ROOT_ABS/" ROOT_LINE="$ROOT_LINE" node -e '
            let s = require("fs").readFileSync(0, "utf8");
            if (!s.includes(process.env.ROOT_LINE)) { console.error("e4: ROOT line not found"); process.exit(3); }
            process.stdout.write(s.replace(process.env.ROOT_LINE, "const ROOT = " + JSON.stringify(process.env.ROOT_ABS) + ";"));
          ' > "$E4/$ben.test.ts"
    done
    # diff exits 1 when the copies differ; read its output without letting pipefail take that as a failure.
    hieu=$(diff "$E4/goc.test.ts" "$E4/dau.test.ts" || true)
    if [ "$(grep -c '^[<>]' <<<"$hieu")" != 2 ] || ! grep -q '^> *}, 90_000);$' <<<"$hieu"; then
      echo "e4: the two copies differ by more than the budget line"; head <<<"$hieu"; exit 1
    fi
    printf 'export default { test: { include: ["*.test.ts"], globalSetup: [%s] } };\n' \
      "\"$ROOT_ABS/tests/support/temp-root.ts\"" > "$E4/vitest.config.mjs"
    set +e
    dau=$(npx vitest run dau.test.ts --root "$E4" --config "$E4/vitest.config.mjs" -t "$CA" --testTimeout=100 2>&1); m_dau=$?
    goc=$(npx vitest run goc.test.ts --root "$E4" --config "$E4/vitest.config.mjs" -t "$CA" --testTimeout=100 2>&1); m_goc=$?
    set -e
    ok=1
    if [ "$m_dau" -eq 0 ] && grep -q "1 passed" <<<"$dau"; then echo "e4: head green under a 100 ms shared limit"
    else echo "e4: head NOT green under a 100 ms shared limit (exit $m_dau)"; echo "$dau" | tail -20; ok=0; fi
    if [ "$m_goc" -ne 0 ] && grep -q "Test timed out in 100ms" <<<"$goc"; then echo "e4: base red: Test timed out in 100ms"
    else echo "e4: base NOT red with a timeout (exit $m_goc)"; echo "$goc" | tail -20; ok=0; fi
    [ "$ok" = 1 ] ;;
  *) echo "usage: chay.sh E1..E4" >&2; exit 2 ;;
esac
