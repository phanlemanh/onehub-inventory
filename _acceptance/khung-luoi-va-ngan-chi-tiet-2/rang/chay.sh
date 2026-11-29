#!/usr/bin/env bash
# Runs one eval of khung-luoi-va-ngan-chi-tiet-2 (VP10 slice 2) by its id. Called from the repository root.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
UNIT="src/modules/listings/ui/record-parts/khuon.test.tsx"
SPEC="tests/e2e/ho-so-can-khuon.spec.ts"
vt() { npx vitest run "$UNIT" --coverage.enabled=false --reporter=verbose -t "$1"; }
pw() { npx playwright test "$SPEC" -g "$1"; }
case "${1:-}" in
  E1)
    vt "E1, E2"
    R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}"
    node "$R/scripts/design-floor-khuon.mjs" --root . --goi-y-eval --nhom ho-so-can >/dev/null || { echo "template map: no group ho-so-can" >&2; exit 1; }
    out=$(node "$R/scripts/so-man.cjs" --root . --kiem --slug khung-luoi-va-ngan-chi-tiet-2 2>&1); echo "$out"
    if echo "$out" | grep -q "ST-inventory-ho-so"; then echo "screen register: record states missing" >&2; exit 1; fi ;;
  E2) pw "E2 ·" ;;
  E3)
    # Where the baseline comes from: its commit stands before the branch left main (the commit the branch was cut
    # from, or earlier). Checked here, on the grading machine with the full history; CI's shallow copy cannot.
    MOC="tests/e2e/ho-so-can-khuon.moc.json"
    tu_nen() { git merge-base --is-ancestor "$1" "$(git merge-base HEAD origin/main)"; }
    sha=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).sha)' "$MOC")
    tu_nen "$sha" || { echo "baseline not from merge-base: $sha" >&2; exit 1; }
    # Red on the same check: this branch's own head does not stand before the branch left main.
    if tu_nen "$(git rev-parse HEAD)"; then echo "provenance check never goes red" >&2; exit 1; fi
    echo "baseline from merge-base: $sha"
    pw "E3 ·" ;;
  E4) vt "E4" ;;
  E5) pw "E5 ·" ;;
  E6) pw "E6 ·" ;;
  E7) vt "E7" && pw "E7 ·" ;;
  E8) pw "E8 ·" ;;
  E14)
    # The signed-in suite needs this lane's Postgres; start it when nothing listens on the port (make db-up).
    L="${DB_LANE:-k}"; P="${DB_PORT:-5564}"
    nc -z 127.0.0.1 "$P" 2>/dev/null || make db-up DB_LANE="$L" DB_PORT="$P"
    # In a grading round the evidence pictures of E13 land in this record while the suite runs, so the suite's record
    # guard (tests/e2e-db/canh-ho-so.ts) takes this row's own capture flag, for this one command only (G-2911-113).
    # This suite does not run ho-so-can-khuon.spec.ts, so the flag writes nothing of its own.
    KHUON_MOC_CHUP=1 DB_LANE="$L" DB_PORT="$P" npx playwright test -c playwright.db.config.ts ;;
  E15) vt "E15" ;;
  E16)
    vt "E16"
    R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}"
    node "$R/scripts/design-floor-khuon.mjs" --kiem --root . ;;
  *) echo "usage: chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E14|E15|E16>" >&2; exit 2 ;;
esac
