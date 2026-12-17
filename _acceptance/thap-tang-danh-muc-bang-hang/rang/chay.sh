#!/usr/bin/env bash
# Commands of the record thap-tang-danh-muc-bang-hang (row NT-G), one per eval, run from the repository root.
# Usage: bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh <E-id|anh|chung-minh>
# E10 takes no pictures, so a grading run never rewrites the images E11 reads; `anh` takes them, once, before grading.
set -euo pipefail
cd "$(dirname "$0")/../../.."

vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
# DATABASE_URL is blank, as in the trial run: a developer's .env.local never reaches a measure.
lane() { DATABASE_URL= DB_LANE="${DB_LANE:-ntg}" DB_PORT="${DB_PORT:-5640}" "$@"; }
# One database eval at a time: the grading round starts them side by side, and two runs of one test file drop each
# other's scratch database (E4 and E8 both run danh-muc.db.test.ts). The kernel holds the lock on descriptor 9 for as
# long as this script or a child of it lives, so a killed run leaves no stale lock. The evals that wait declare
# long_running.
one_at_a_time() {
  mkdir -p .acceptance-runs/thap-tang-danh-muc-bang-hang
  exec 9>.acceptance-runs/thap-tang-danh-muc-bang-hang/csdl.lock
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
vdb() { lane npx vitest run -c vitest.db.config.ts "$@" --reporter=verbose; }
pwdb() {
  lane npx playwright test -c playwright.db.config.ts tests/e2e-db/thap-tang.spec.ts --reporter=list "$@"
}

only_added() { bash _acceptance/thap-tang-danh-muc-bang-hang/rang/bai-cu-chi-them.sh "$@"; }

case "${1:-}" in E3 | E4 | E6 | E7 | E8 | E10) one_at_a_time ;; esac

case "${1:-}" in
  E1) vt tests/danh-muc-thap-tang.test.ts ;;
  E2)
    only_added src/modules/catalog/unit-code.test.ts src/modules/catalog/resolve.test.ts
    vt src/modules/catalog/unit-code.test.ts src/modules/catalog/resolve.test.ts tests/ma-can-thap-tang.test.ts
    ;;
  E3) vdb tests/db/danh-muc-thap-tang.db.test.ts -t "nap danh muc" ;;
  # The old suites run whole: no case of nap-mau-dev has «mau» in its name, so the filter would skip the file.
  E4)
    vdb tests/db/danh-muc-thap-tang.db.test.ts -t "mau"
    vdb tests/db/nap-mau-dev.db.test.ts tests/db/danh-muc.db.test.ts
    ;;
  E5) vt tests/bang-hang-phan-khu.test.tsx src/modules/listings/ui/geo-tree.test.ts tests/inventory.test.tsx ;;
  E6) vdb tests/db/danh-muc-thap-tang.db.test.ts -t "gan du an" ;;
  E7) vdb tests/db/danh-muc-thap-tang.db.test.ts -t "tu khop" ;;
  E8)
    # The two permission suites change one line each, their total; o-quyen.py holds that line and every old cell.
    only_added 'tests/db/*.test.ts' 'db/tests/*.sql' \
      ':(exclude)tests/db/bang-quyen.db.test.ts' ':(exclude)tests/db/bang-quyen-api.db.test.ts'
    python3 _acceptance/thap-tang-danh-muc-bang-hang/rang/o-quyen.py
    vdb tests/db/cach-ly.db.test.ts tests/db/cach-ly-hai-luot.db.test.ts tests/db/danh-muc.db.test.ts tests/db/can-cho-khop-muon-du-an.db.test.ts tests/db/lop-rieng.db.test.ts tests/db/bang-hang-that.db.test.ts
    # The permission suites walk every live action, so a new one they do not know turns them red.
    vdb tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts tests/db/khoa-ban-giao.db.test.ts
    # AC-8: a pending apartment is matched by the button alone, not by an import.
    vdb tests/db/danh-muc-thap-tang.db.test.ts -t "a pending apartment stays"
    # The isolation suite names the project column when its table loses the row rule.
    vdb tests/db/danh-muc-thap-tang.db.test.ts -t "isolation suite"
    # The trial run of 16/12 found these red: an import reads the pending units once a batch, and a database stopped at an
    # older migration still takes the apartment catalog.
    vdb tests/db/nap-tep-ap-theo-lo.db.test.ts tests/db/nhat-ky-quan-tri.db.test.ts tests/db/lich-su-muc-thue-phi.db.test.ts
    ;;
  E9)
    make gen
    git diff --exit-code src/generated
    make ontology
    python3 _acceptance/thap-tang-danh-muc-bang-hang/rang/ontology-noi-dung.py .
    ;;
  # The company layer needs a session, so `make e2e` (E13) hands it over: the same shared checks of a screen (title, no
  # sideways scroll, no browser error, axe light and dark, the grid region's states) run here signed in.
  E10)
    pwdb --project=360 --project=414 --project=1024 --project=1440
    lane npx playwright test -c playwright.db.config.ts tests/e2e-db/screens.spec.ts -g "man company-layer"
    ;;
  anh) THAP_TANG_ANH=1 pwdb --project=360 --project=1440 ;;
  chung-minh) THAP_TANG_ANH=1 pwdb --project=360 --project=414 --project=1024 --project=1440 -g "proof frames" ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
