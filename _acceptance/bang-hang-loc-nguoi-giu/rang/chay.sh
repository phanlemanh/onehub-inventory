#!/usr/bin/env bash
# Grading commands of bang-hang-loc-nguoi-giu (row BH-6), one step per eval id of evals.yaml; E7 and E9 run through
# config:executors and E10 is looked at by a person or an agent, so they have no step here. From anywhere in the repository:
#   bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh <E1|E2|E3|E4|E5|E6|E8|E11|anh>
# Every step writes down beforehand how many cases it must see pass; dem-ca.mjs is red when one is missing, skipped,
# retried or failed, and when a name of the filter has no case. Each case carries its own red twin. Only `anh` writes into
# the record. E4, E5 need this lane's Postgres (make db-up), E6 and E8 a machine turn.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}"
T=bang-hang-loc-nguoi-giu
HERE=_acceptance/$T/rang
RUNS=.acceptance-runs/$T
mkdir -p "$RUNS"

# <cases wanted> <names, joined by |> <vitest arguments…>: the unit cases of those names, each passed.
dem() {
  local want=$1 names=$2 out code=0
  shift 2
  out="$(mktemp "$RUNS/dem-ca-XXXXXX")"
  npx vitest run "$@" ${names:+-t "$names"} --coverage.enabled=false --reporter=verbose --reporter=json \
    --outputFile.json="$out" || code=$?
  [ "$code" -ne 0 ] || node "$HERE/dem-ca.mjs" vitest "$out" "$want" "$names" || code=$?
  rm -f "$out"
  return "$code"
}
# <cases wanted> <names, joined by |> <playwright command…>: the browser cases of those names, each passed at once.
pwdem() {
  local want=$1 names=$2 out code=0
  shift 2
  out="$(mktemp "$RUNS/dem-ca-XXXXXX")"
  PLAYWRIGHT_JSON_OUTPUT_NAME="$out" "$@" --grep "$names" --retries=0 \
    --reporter=list,./tests/e2e/gac-hydration.ts,json || code=$?
  [ "$code" -ne 0 ] || node "$HERE/dem-ca.mjs" playwright "$out" "$want" "$names" || code=$?
  rm -f "$out"
  return "$code"
}
SAMPLE=(env DATABASE_URL= npx playwright test "tests/e2e/$T.spec.ts" --workers=2)
DB=(npx playwright test -c playwright.db.config.ts "tests/e2e-db/$T.spec.ts")

case "${1:-}" in
  E1) dem 4 "o-nguoi-giu|dan-qua-cot-nguoi-giu|bang-mau-co-ma" "tests/$T.test.ts" ;;
  # khong-lo-ma: the cell, the strip, the open list, a group and a copy never show a keeper's code.
  E2) dem 14 "loc-mot-gia-tri|loc-ket-hop|khong-lo-ma" "tests/$T.test.tsx" ;;
  E3) dem 5 "dia-chi-quay-vong|dia-chi-khong-mang-ten" "tests/$T.test.ts" ;;
  # Two cases at four widths.
  E4) pwdem 8 "tai-lai-giu-loc|sau-khi-nhan" "${DB[@]}" ;;
  # The case leaves 414 and 1024 out, so only its two widths are asked for and none is skipped.
  E5) pwdem 2 "bon-vai" "${DB[@]}" --project=1440 --project=360 ;;
  # Three cases at four widths.
  E6) pwdem 12 "bon-kho-sang-toi|axe \(light\)|axe \(dark\)" "${SAMPLE[@]}" ;;
  E8) make check && node "$HERE/chi-mot-ky-vong.mjs" ;;
  # The grids with no labels per value, then every test the shared grid parts already had (no fixed count: the folder
  # belongs to every row; at least one, none skipped).
  E11) dem 2 "luoi-khac-giu-nguyen" "tests/$T.test.ts" && dem + "" src/components/candidate ;;
  # The eight pictures of the state, into evidence/: inventory-<width>-<sang|toi>-loc-nguoi-giu.png.
  anh) BANG_HANG_NGUOI_GIU_ANH=1 pwdem 4 "bon-kho-sang-toi" "${SAMPLE[@]}" ;;
  *) echo "usage: chay.sh E1 | E2 | E3 | E4 | E5 | E6 | E8 | E11 | anh" >&2; exit 2 ;;
esac
