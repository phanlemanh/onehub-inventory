#!/usr/bin/env bash
# Grading commands of bang-hang-loc-nguoi-giu (row BH-6), one step per eval id of evals.yaml; E7 and E9 run through
# config:executors. E10 walks the screen and leaves pictures under .acceptance-runs/ for whoever looks at them.
# From anywhere in the repository:
#   bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh <E1|E2|E3|E4|E5|E6|E8|E10|E11|E12|E13|anh>
# Every step writes down beforehand how many cases it must see pass; dem-ca.mjs is red when one is missing, skipped,
# retried or failed, and when a name of the filter has no case. Each case carries its own red twin. Only `anh` writes into
# the record. E4, E5, E10, E12, E13 need this lane's Postgres (make db-up), E6 and E8 a machine turn.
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
  E1) dem 6 "o-nguoi-giu|ten-dai|dan-qua-cot-nguoi-giu|bang-mau-co-ma" "tests/$T.test.ts" ;;
  # khong-lo-ma: the cell, the strip, the open list, a group and a copy never show a keeper's code.
  E2) dem 15 "loc-mot-gia-tri|loc-ket-hop|khong-lo-ma" "tests/$T.test.tsx" ;;
  # dia-chi-khong-mang-ten: twelve kinds of column, the count of them, and eleven red twins. doc-loi-roi-doc-lai: the first
  # read of the page failed, the keeper filter of the address is judged on the read that works. goc-nhin-da-luu: saved views.
  E3) dem 37 "dia-chi-quay-vong|dia-chi-khong-mang-ten|doc-loi-roi-doc-lai|goc-nhin-da-luu" "tests/$T.test.ts" "tests/$T.test.tsx" ;;
  # Two cases at four widths.
  E4) pwdem 8 "tai-lai-giu-loc|sau-khi-nhan" "${DB[@]}" ;;
  # The case leaves 414 and 1024 out, so only its two widths are asked for and none is skipped.
  E5) pwdem 2 "bon-vai" "${DB[@]}" --project=1440 --project=360 ;;
  # Three cases at four widths; then the keys on a column's head and in the list it opens, eight cases at two widths.
  E6)
    pwdem 12 "bon-kho-sang-toi|axe \(light\)|axe \(dark\)" "${SAMPLE[@]}"
    pwdem 16 "dau-cot-giu-phim|o-du-lieu-van-mo-ho-so" env DATABASE_URL= npx playwright test \
      tests/e2e/phim-dau-cot.spec.ts --workers=2 --project=1024 --project=1440
    ;;
  # `make check` scans the folders, so a file another step left there would be judged as the row's own (round 3).
  E8)
    stray="$(git status --porcelain --untracked-files=all -- src tests)"
    if [ -n "$stray" ]; then
      printf 'E8: cây chấm có tệp lạ hay tệp sửa dở, dừng trước khi soát:\n%s\n' "$stray" >&2
      exit 1
    fi
    make check && node "$HERE/chi-mot-ky-vong.mjs"
    ;;
  # The keyboard walk of E10, its twelve pictures in .acceptance-runs/bang-hang-loc-nguoi-giu/anh/E10-*.png.
  E10)
    BANG_HANG_NGUOI_GIU_ANH=1 pwdem 2 "chon-bang-ban-phim" "${DB[@]}" --project=1440 --project=360
    ls "$RUNS"/anh/E10-*.png
    ;;
  # The grids with no labels per value, then every test the shared grid parts already had (no fixed count: the folder
  # belongs to every row; at least one, none skipped).
  E11) dem 3 "luoi-khac-giu-nguyen" "tests/$T.test.ts" && dem + "" src/components/candidate ;;
  # AC-8 «không chữ bị cắt»: short unit codes whole at 1024 and 1440 on this machine's letters and on Linux's, then the
  # code's place, ring and press area on the three grids at four widths.
  E12)
    pwdem 2 "khong-cat" npx playwright test -c playwright.db.config.ts tests/e2e-db/ma-can-khong-cat.spec.ts \
      --project=1024 --project=1440
    out="$(mktemp "$RUNS/dem-ca-XXXXXX")"
    PLAYWRIGHT_JSON_OUTPUT_NAME="$out" LINUX_REPORTER=list,json \
      bash "$HERE/linux.sh" db tests/e2e-db/ma-can-khong-cat.spec.ts khong-cat 1024 1440
    node "$HERE/dem-ca.mjs" playwright "$out" 2 "khong-cat"
    rm -f "$out"
    pwdem 12 "ma-thang-le" env DATABASE_URL= npx playwright test tests/e2e/ma-can-khong-cat.spec.ts --workers=2
    ;;
  # AC-8 «bài cũ của Bảng hàng xanh» and AC-9 on real data: a row pasted over the keeper column, then the older database
  # tests that paste, count or read the grid's columns, keep a unit or store a view, all at 1440. ten-dai-khong-cat: a name longer than a person column takes, on a card too.
  E13)
    pwdem 2 "ten-dai-khong-cat" npx playwright test -c playwright.db.config.ts --project=360 --project=1024 \
      tests/e2e-db/dan-cot-nguoi-giu.spec.ts
    pwdem 13 "ten-dai-khong-cat|can-dan-do-nguoi-dan-giu|enter them can|dan vao dong trong|ap huy hoan tac|cot dan|dan tran va vai khong quyen|truong nhom|add and edit on screen|company words on inventory|nhan-can-tren-man|doi-nguoi-giu-tren-man|saved view round trip" \
      npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/dan-cot-nguoi-giu.spec.ts \
      tests/e2e-db/them-can-tren-luoi.spec.ts tests/e2e-db/lop-rieng.spec.ts \
      tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts tests/e2e-db/goc-nhin.spec.ts
    ;;
  # The eight pictures of the state, into evidence/: inventory-<width>-<sang|toi>-loc-nguoi-giu.png,
  # and the short codes before and after at two widths.
  anh)
    mkdir -p "$RUNS/anh"
    BANG_HANG_NGUOI_GIU_ANH=1 pwdem 4 "bon-kho-sang-toi" "${SAMPLE[@]}"
    BANG_HANG_NGUOI_GIU_ANH=1 pwdem 2 "khong-cat" npx playwright test -c playwright.db.config.ts \
      tests/e2e-db/ma-can-khong-cat.spec.ts --project=1024 --project=1440
    cp "$RUNS"/anh/ma-can-{1024,1440}-{truoc,sau}.png "_acceptance/$T/evidence/"
    ;;
  *) echo "usage: chay.sh E1 | E2 | E3 | E4 | E5 | E6 | E8 | E10 | E11 | E12 | E13 | anh" >&2; exit 2 ;;
esac
