#!/usr/bin/env bash
# The whole trial of row DT-11 before its grading round, on the machine the lane holds. It runs every step even when one
# is red, keeps each log, and ends with one table: a step that is red, or was never reached, makes the trial red.
# Usage: bash _acceptance/danh-muc-du-an-vnre/rang/thu.sh [--ke | <step>...]     --ke lists the steps and runs nothing
# Needs this lane's Postgres (DB_LANE, DB_PORT). Browser and database steps run one after another, never side by side.
set -uo pipefail
cd "$(dirname "$0")/../../.."

CHAY=_acceptance/danh-muc-du-an-vnre/rang/chay.sh
OUT=.acceptance-runs/danh-muc-du-an-vnre/thu-$(git rev-parse --short HEAD)
export NO_COLOR=1 DATABASE_URL= VNRE_API_KEY= DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}"
# As on CI: these steps know no lane.
no_lane() { env -u DB_LANE -u DB_PORT "$@"; }
e2e_db() { npx playwright test -c playwright.db.config.ts "$@" --reporter=list; }

# The steps of the shared grid (asked by the batch supervisor, 2026-12-22) are named apart, so none is left out:
#   E17        Enter on the cell of the row's actions; no button cut at 360, 414, 1024 and 1440
#   luoi       the nine grids of the product side by side (row BH-7)
#   bang-hang  every browser suite of the inventory grid, which names no direct button and must stay as it was
#   db-chia    asked by name only: co-lap and db-tron together, split over three Postgres (db-chia.sh)
STEPS=(check build co-lap db-tron E{1..15} E17 E20 E21 E22 anh luoi bang-hang e2e e2e-db-tron)

run() {
  case "$1" in
    check) no_lane make check ;;
    build) no_lane npm run build ;;
    co-lap) bash db/scripts/cach-ly.sh ;;
    db-tron) npx vitest run --config vitest.db.config.ts --coverage.enabled=false ;;
    db-chia) bash "${CHAY%chay.sh}db-chia.sh" "$OUT/db-chia" ;;
    E*) bash "$CHAY" "$1" ;;
    anh) bash "$CHAY" anh ;;
    luoi) e2e_db tests/e2e-db/luoi-mot-kieu.spec.ts ;;
    bang-hang) e2e_db tests/e2e-db/{bang-hang-,khung-luoi-,ma-can-,sua-,them-can}*.spec.ts tests/e2e-db/{goc-nhin,dan-cot-nguoi-giu,dong-hop-xoa,loc-loi-thuong,chuan-hoa-mo-can}.spec.ts ;;
    e2e) no_lane make e2e ;;
    e2e-db-tron) e2e_db ;;
    *) echo "no step named $1" >&2; return 2 ;;
  esac
}

[ "${1:-}" = --ke ] && { printf '%s\n' "${STEPS[@]}"; exit 0; }
[ $# -gt 0 ] && STEPS=("$@")
[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "the tree has edits: a trial is of one commit" >&2; exit 2; }
mkdir -p "$OUT"
red=0
for step in "${STEPS[@]}"; do
  start=$(date +%s)
  run "$step" >"$OUT/$step.log" 2>&1
  code=$?
  [ $code -eq 0 ] || red=$((red + 1))
  printf '%s\t%s\t%ss\n' "$step" "$code" "$(($(date +%s) - start))" | tee -a "$OUT/bang.tsv"
done
echo "trial of $(git rev-parse --short HEAD): ${#STEPS[@]} steps, $red red; logs in $OUT"
[ $red -eq 0 ]
