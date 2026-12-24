#!/usr/bin/env bash
# Grading commands of bang-hang-du-cot (row 3i), one step per eval id of evals.yaml; E9 and E12 run through
# config:executors. From anywhere in the repository:
#   bash _acceptance/bang-hang-du-cot/rang/chay.sh <E1|E2|E3|E4|E5|E6|E7|E8|E10|E11|E13|E14|E15>
# Every step writes down beforehand how many cases it must see pass; dem-ca.mjs is red when one is missing, skipped,
# retried or failed, and when a name of the filter has no case. Each case carries its own red twin. E3, E5, E6, E7, E13, E14, E15 need
# this lane's Postgres (make db-up); E8 and E10 need a machine turn.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5592}"
T=bang-hang-du-cot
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
UNIT=("tests/$T.test.ts" "tests/$T.test.tsx")
SAMPLE=(env DATABASE_URL= npx playwright test --workers=2)
DB=(npx playwright test -c playwright.db.config.ts "tests/e2e-db/$T.spec.ts")

case "${1:-}" in
  E1) dem 3 "thu-tu-cot|ten-cot-theo-san|goc-nhin-cu" "${UNIT[@]}" ;;
  E2) dem 2 "gia-tri-o|tang-theo-loai" "${UNIT[@]}" ;;
  E3)
    dem 2 "doi-chu-giu-loc|ma-la" "${UNIT[@]}"
    pwdem 1 "goc-nhin-luu-that" "${DB[@]}" --project=1440
    ;;
  E4) dem 3 "loc-dung-gia-tri|loc-khoang-tang|sap-tang" "${UNIT[@]}" ;;
  # Editing on the cell exists from 1024 up; the record at all four widths.
  E5)
    pwdem 4 "sua-tren-o|o-khoa" "${DB[@]}" --project=1024 --project=1440
    pwdem 4 "ho-so-khop-bang" "${DB[@]}"
    ;;
  E6)
    dem 2 "bam-o-khoa|dang-chon-mot" "${UNIT[@]}"
    pwdem 2 "doi-loai-giu-tang|o-tang-khoa-theo-loai" "${DB[@]}" --project=1440
    ;;
  E7)
    dem 2 "doc-o-dan|dan-loai-va-tang" "${UNIT[@]}"
    pwdem 3 "dan-mot-lan|dan-khoi-cu|dan-dong-them-can" "${DB[@]}" --project=1440
    ;;
  # Three cases at four widths, the card on the two phones, the second column where it stands, then the older width test.
  E8)
    pwdem 12 "bon-kho-sang-toi|axe \(light\)|axe \(dark\)" "${SAMPLE[@]}" "tests/e2e/$T.spec.ts"
    pwdem 2 "the-can-giu-nguyen" "${SAMPLE[@]}" "tests/e2e/$T.spec.ts" --project=360 --project=414
    pwdem 2 "cot-hai-khong-so" "${SAMPLE[@]}" "tests/e2e/$T.spec.ts" --project=1024 --project=1440
    pwdem + "" "${SAMPLE[@]}" tests/e2e/screens/inventory-width.spec.ts --project=1440
    ;;
  # `make check` scans the folders, so a file another step left there would be judged as the row's own.
  E10)
    stray="$(git status --porcelain --untracked-files=all -- src tests)"
    if [ -n "$stray" ]; then
      printf 'E10: cây chấm có tệp lạ hay tệp sửa dở, dừng trước khi soát:\n%s\n' "$stray" >&2
      exit 1
    fi
    if grep -rnE 'columns=five|=== "five"' src; then
      echo "E10: src/ còn lối thử columns=five" >&2
      exit 1
    fi
    make check && node "$HERE/chi-mot-ky-vong.mjs"
    ;;
  E11) dem 1 "cot-cu-giu-nguyen" "${UNIT[@]}" && dem + "" src/components/candidate ;;
  # The walk of the ui-check: two widths, light and dark inside the case; pictures under .acceptance-runs/.
  E13)
    BANG_HANG_DU_COT_ANH=1 pwdem 2 "di-bang-ban-phim" "${DB[@]}" --project=1440 --project=360
    ls "$RUNS"/anh/E13-*.png
    ;;
  # Edits that overlap on one unit: two grids in two halves each (three cells and the count a file), the cases of their
  # own, the four red twins, what the real door answers for every cell, then one unit on the real server.
  E14)
    dem 16 "luoi-chong|luoi-hoan-tac" "tests/$T-chong-1.test.tsx" "tests/$T-chong-2.test.tsx" \
      "tests/$T-hoan-tac-1.test.tsx" "tests/$T-hoan-tac-2.test.tsx"
    dem 15 "rieng-" "tests/$T-rieng.test.tsx"
    dem 74 "khac-" "tests/$T-nguoi-khac.test.tsx"
    dem 4 "pha-cho|pha-gio|pha-chup|pha-cua" "tests/$T-chong-pha.test.tsx"
    dem 1 "cua-tra-gia-tri-vua-ghi" -c vitest.db.config.ts "tests/db/$T-cua-ghi.db.test.ts"
    pwdem 1 "chong-tren-may-chu" "${DB[@]}" --project=1440
    ;;
  # The company's own words of the three columns, and the names its own fields may not take.
  E15)
    dem 3 "ten-cot-chuan|ten-truong-rieng" "tests/$T-ten-cot.test.ts"
    dem 6 "doi-chu-ba-cot|truong-trung-ten-cot|truong-co-tu-truoc" -c vitest.db.config.ts "tests/db/$T-ten-cot.db.test.ts"
    pwdem 1 "doi-chu-tren-man" "${DB[@]}" --project=1440
    ;;
  *) echo "usage: chay.sh E1 | E2 | E3 | E4 | E5 | E6 | E7 | E8 | E10 | E11 | E13 | E14 | E15" >&2; exit 2 ;;
esac
