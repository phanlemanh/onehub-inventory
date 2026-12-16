#!/usr/bin/env bash
# Commands of the record nap-tep-ai-de-xuat (row NT-E), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh <E-id>
# Database runs use this record's lane (DB_LANE nte, DB_PORT 5630): make db-up DB_LANE=nte DB_PORT=5630 first.
# E7 starts a dev server on the lane's Postgres and writes evidence/E7-*.png.
# E6 calls the real API and costs money: it needs ANTHROPIC_API_KEY (the owner sets it with make dat-khoa).
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# One database test run at a time: two evals running the same file side by side drop each other's scratch database
# (record anh-va-san-sang-ban, round 1). The trap lives only while the lock is ours (row 13a, G-0712-33).
VTDB_LOCK=".acceptance-runs/nap-tep-ai-de-xuat/vtdb.lock"
vtdb() {
  mkdir -p "$(dirname "$VTDB_LOCK")"
  until mkdir "$VTDB_LOCK" 2>/dev/null; do
    if [ -f "$VTDB_LOCK/pid" ] && ! kill -0 "$(cat "$VTDB_LOCK/pid" 2>/dev/null)" 2>/dev/null; then rm -rf "$VTDB_LOCK"; fi
    sleep 2
  done
  echo $$ >"$VTDB_LOCK/pid"
  trap 'nha_khoa_vdb' EXIT
  local rc=0
  DATABASE_URL= DB_LANE="${DB_LANE:-nte}" DB_PORT="${DB_PORT:-5630}" npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose || rc=$?
  nha_khoa_vdb
  trap - EXIT
  return "$rc"
}
nha_khoa_vdb() {
  if [ "$(cat "$VTDB_LOCK/pid" 2>/dev/null)" = "$$" ]; then rm -rf "$VTDB_LOCK"; fi
}

case "${1:-}" in
  E1) vt tests/nap-tep-ai-de-xuat.test.ts tests/nap-tep-ai-cho-qua.test.ts tests/nap-tep-ai-cach-dem.test.ts \
    tests/nap-tep-ai-tra-loi.test.ts tests/nap-tep-ai-luot-do.test.ts tests/nap-tep-ai-cot-day.test.ts \
    tests/nap-tep-ai-ngau-nhien.test.ts \
    tests/nap-tep-ai-lua-chon.test.ts ;;
  E14) vt tests/nap-tep-doan-theo-so.test.ts tests/nhap-tep-ghep-cot.test.ts tests/nhap-tep-ghep-cot-dap-an.test.ts ;;
  E2) vt tests/nap-tep-ai-ro-ri.test.ts ;;
  E3) vt tests/nap-tep-ai-man.test.tsx tests/nhap-tep-ghep-cot-man.test.tsx tests/nhap-excel-man.test.tsx ;;
  # E4 also runs the permission table of every API door: the guess's four cells are in it (found before round 8).
  E4) vtdb tests/db/nap-tep-ai-de-xuat.db.test.ts tests/db/bang-quyen-api.db.test.ts ;;
  E5) vt tests/nap-tep-ai-mot-cua.test.ts && vtdb tests/db/nhap-excel.db.test.ts -t "one door" ;;
  E6) make eval ;;
  # E7: the screen pictures for the ui-check grader. The dev server answers the guess from the fake file (never in
  # production), and the run is red unless the server gave the guess at both widths; NAP_TEP_AI_ANH lets the signed-in
  # suite write the pictures into evidence/ (tests/e2e-db/canh-ho-so.ts).
  E7)
    log="$(mktemp)"
    DATABASE_URL= NAP_TEP_AI_ANH=1 NAP_TEP_AI_GIA="$PWD/evals/nap-tep-ai/gia-man.json" \
      DB_LANE="${DB_LANE:-nte}" DB_PORT="${DB_PORT:-5630}" \
      npx playwright test -c playwright.db.config.ts tests/e2e-db/nap-tep-ai.spec.ts --project=1440 --project=1024 | tee "$log"
    n="$(grep -c "E7: the server gave the guess at" "$log" || true)"; rm -f "$log"
    [ "$n" = 2 ] || { echo "chay.sh E7: the server gave the guess at $n of 2 widths" >&2; exit 1; }
    ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
