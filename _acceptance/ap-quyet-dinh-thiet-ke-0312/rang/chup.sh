#!/usr/bin/env bash
# Frames of record ap-quyet-dinh-thiet-ke-0312: rang/anh.pw.ts run on this branch (evidence/sau, evidence/pha) and on
# the commit before the round (evidence/truoc), each on the lane's database. Usage, from the repository root:
#   bash _acceptance/ap-quyet-dinh-thiet-ke-0312/rang/chup.sh [sau|truoc]
set -euo pipefail
cd "$(dirname "$0")/../../.."
ROOT="$PWD"
REC="$ROOT/_acceptance/ap-quyet-dinh-thiet-ke-0312"
BEFORE=efb887f5
SPEC=tests/e2e-db/zz-anh-ap-0312.spec.ts

run_in() {
  local tree="$1" sau="$2"
  cp "$REC/rang/anh.pw.ts" "$tree/$SPEC"
  (
    cd "$tree"
    AP_0312_ANH=1 AP_ANH_OUT="$REC/evidence" AP_ANH_SAU="$sau" DB_LANE="${DB_LANE:-sheet}" DB_PORT="${DB_PORT:-5590}" \
      npx playwright test -c playwright.db.config.ts "$SPEC" --project=1440 --reporter=list
  ) || status=$?
  rm -f "$tree/$SPEC"
  return "${status:-0}"
}

case "${1:-sau}" in
  sau) run_in "$ROOT" 1 ;;
  truoc)
    WT="${AP_TRUOC:-${TMPDIR:-/tmp}/ap-0312-truoc}"
    [ -d "$WT" ] || git worktree add --detach "$WT" "$BEFORE" >/dev/null
    [ -e "$WT/node_modules" ] || ln -s "$ROOT/node_modules" "$WT/node_modules"
    run_in "$WT" 0
    ;;
  *) echo "cách dùng: chup.sh [sau|truoc]" >&2; exit 2 ;;
esac
