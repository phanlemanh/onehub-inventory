#!/usr/bin/env bash
# Commands of the record bo-truong-theo-loai-hinh (row DT-7), one per eval, run from the repository root.
# Usage: bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh <E-id|anh>
# Unit evals pin how many cases pass, so a case skipped by a filter or a typo is red, not green. The database and
# browser evals run on this lane's Postgres (DB_LANE l, DB_PORT 5585 unless set).
set -euo pipefail
cd "$(dirname "$0")/../../.."
R=_acceptance/bo-truong-theo-loai-hinh/rang

plain() { sed $'s/\033\\[[0-9;]*m//g'; }

# Runs a test command; red unless exactly `want` cases passed and none failed.
pinned() {
  local want="$1" out rc=0
  shift
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  local got
  got="$(printf '%s\n' "$out" | plain | grep -oE 'Tests +[0-9]+ passed' | grep -oE '[0-9]+' | tail -1)"
  [ "${got:-0}" = "$want" ] || {
    echo "chay.sh: ${got:-0} cases passed, wanted $want" >&2
    return 3
  }
}
vt() { npx vitest run --coverage.enabled=false --reporter=verbose "$@"; }
vdb() {
  DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" \
    npx vitest run -c vitest.db.config.ts tests/db/bo-truong-theo-loai-hinh.db.test.ts -t "$1" --reporter=verbose
}
# The browser cases of this row on the lane's database; `-g` picks the eval's cases by their title.
pwdb() {
  DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" DATABASE_URL= \
    npx playwright test -c playwright.db.config.ts tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts --reporter=list "$@"
}

OLD_UNIT=(
  tests/ho-so-du-thong-tin.test.ts tests/ho-so-du-thong-tin.test.tsx tests/sua-ca-ho-so.test.tsx
  tests/sua-thong-tin-can.test.tsx tests/tin-rao-giu-gia-tri-rieng.test.tsx tests/tin-rao-gia-tri-rieng.test.ts
  tests/them-can-canh-noi.test.ts tests/them-can-canh-trang-khach.test.ts tests/them-can-gan-dung.test.ts
  tests/them-can-kiem.test.ts tests/them-can-mo-hinh.test.ts tests/them-can-tren-luoi.test.ts
  src/modules/listings/ui/record-parts/draft-copy.test.ts src/modules/listings/ui/record-parts/draft-focus.test.ts
  src/modules/listings/ui/record-parts/draft-keeper.test.tsx src/modules/listings/ui/record-parts/draft-move.test.ts
  src/modules/listings/ui/record-parts/draft-rules.test.ts src/modules/listings/ui/record-parts/draft-save.test.tsx
  src/modules/listings/ui/record-parts/draft-search.test.tsx src/modules/listings/ui/record-parts/draft-submit.test.ts
  src/modules/listings/ui/record-parts/draft-suggest.test.ts src/modules/listings/ui/record-parts/draft-summary.test.ts
  src/modules/listings/add-listing.test.ts tests/bang-hang-phan-khu.test.tsx tests/danh-muc-thap-tang.test.ts
  tests/ma-can-thap-tang.test.ts tests/ghi-cuoc-goi-luat.test.ts
)

case "${1:-}" in
  E1) pinned 19 vt tests/bo-truong-theo-loai-hinh-man.test.tsx -t "E1" ;;
  E2)
    pinned 3 vdb "E2"
    pinned 1 vt src/modules/listings/unit-search.test.ts -t "near place once"
    pwdb -g "AC-2"
    ;;
  E3)
    pinned 10 vt tests/bo-truong-theo-loai-hinh.test.ts -t "E3|guess"
    pinned 4 vt tests/bo-truong-theo-loai-hinh-man.test.tsx -t "E3"
    pwdb -g "AC-3" --project=1440
    ;;
  E4) pwdb -g "AC-4" --project=1440 --project=360 ;;
  E5)
    pinned 4 vdb "E5"
    pinned 1 vt src/modules/listings/add-listing-attributes.test.ts -t "before making the unit"
    pinned 1 vt src/modules/listings/ui/record-parts/draft-submit.test.ts -t "unit-attribute"
    ;;
  E6) pinned 9 vt tests/bo-truong-theo-loai-hinh-man.test.tsx -t "E6" ;;
  E7) pinned 2 vdb "E7" ;;
  E8) pinned 3 vdb "E8" ;;
  E9)
    pinned 42 vt tests/bo-truong-theo-loai-hinh-du.test.ts
    pinned 6 vt tests/bo-truong-theo-loai-hinh-man.test.tsx -t "E9"
    ;;
  E11) pwdb -g "AC-6" --project=1440 --project=360 ;;
  E12)
    # DOI_BAI_CU_BASE: the tree this record was pinned on, when it holds other pull requests not yet in the main branch
    # (decision line of 2026-12-20, rule 44). Unset, the base is the merge base with the main branch, as before.
    node "$R/doi-bai-cu.mjs" --thu
    if [ -n "${DOI_BAI_CU_BASE:-}" ]; then
      echo "chay.sh E12: base $(git rev-parse "$DOI_BAI_CU_BASE") tree $(git rev-parse "$DOI_BAI_CU_BASE^{tree}")"
      node "$R/doi-bai-cu.mjs" --base "$DOI_BAI_CU_BASE"
    else
      node "$R/doi-bai-cu.mjs"
    fi
    pinned 384 vt "${OLD_UNIT[@]}"
    ;;
  E13)
    DB_LANE="${DB_LANE:-l}" DB_PORT="${DB_PORT:-5585}" DATABASE_URL= \
      npx playwright test -c playwright.db.config.ts tests/e2e-db/them-can.spec.ts \
      tests/e2e-db/them-can-tren-luoi.spec.ts tests/e2e-db/khuon-tao-moi.spec.ts tests/e2e-db/thap-tang.spec.ts \
      --reporter=list
    pwdb -g "AC-8"
    ;;
  anh) BO_TRUONG_ANH=1 pwdb -g "anh" ;;
  *)
    echo "unknown eval: ${1:-}" >&2
    exit 2
    ;;
esac
