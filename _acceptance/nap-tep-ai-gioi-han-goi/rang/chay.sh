#!/usr/bin/env bash
# Commands of the record nap-tep-ai-gioi-han-goi (row NT-K), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-ai-gioi-han-goi/rang/chay.sh <E-id>
# Database runs need this record's lane first: make db-up DB_LANE=a DB_PORT=5583. No command calls the real API.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-a}" DB_PORT="${DB_PORT:-5583}" DATABASE_URL= ANTHROPIC_API_KEY=

# One database run at a time: two runs on one lane drop each other's scratch database.
LOCK=".acceptance-runs/nap-tep-ai-gioi-han-goi/db.lock"
release() { if [ "$(cat "$LOCK/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$LOCK"; fi; }
lock() {
  mkdir -p "$(dirname "$LOCK")"
  until mkdir "$LOCK" 2>/dev/null; do
    if [ -f "$LOCK/pid" ] && ! kill -0 "$(cat "$LOCK/pid" 2>/dev/null)" 2>/dev/null; then rm -rf "$LOCK"; fi
    sleep 2
  done
  echo $$ >"$LOCK/pid"
  trap release EXIT
}

case "${1:-}" in
  E1) npx vitest run --coverage.enabled=false --reporter=verbose \
    tests/nap-tep-ai-de-xuat.test.ts tests/nap-tep-ai-cot-day.test.ts ;;
  E2) lock; npx vitest run -c vitest.db.config.ts --reporter=verbose \
    tests/db/nap-tep-ai-de-xuat.db.test.ts tests/db/bang-quyen-api.db.test.ts ;;
  E3) lock; bash db/scripts/cach-ly.sh ;;
  # The dev server answers the guess from the fake file and allows one call a day, so the second file meets the limit.
  E4) lock; IMPORT_AI_CALLS_PER_DAY=1 NAP_TEP_AI_GIA="$PWD/evals/nap-tep-ai/gia-man.json" \
    npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-ai-gioi-han.spec.ts --project=1440 ;;
  E5) npx vitest run --coverage.enabled=false --reporter=verbose tools/deploy tests/van-hanh.test.ts ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
