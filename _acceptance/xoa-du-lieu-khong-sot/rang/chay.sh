#!/usr/bin/env bash
# Grading commands of xoa-du-lieu-khong-sot (row 18e), one case per eval id. Each vitest step fails on zero tests run
# (dem-ca.mjs, copied from row 18b). Written at S1: the test files named here are written in S3; until then every case
# fails.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-i}" DB_PORT="${DB_PORT:-5591}"
T=xoa-du-lieu-khong-sot
dem() {
  mkdir -p ".acceptance-runs/$T"
  local out; out="$(mktemp ".acceptance-runs/$T/dem-ca-XXXXXX")"
  local code=0
  npx vitest run "$@" --reporter=verbose --reporter=json --outputFile.json="$out" || code=$?
  [ "$code" -eq 0 ] && { node "_acceptance/$T/rang/dem-ca.mjs" "$out" "$@" || code=$?; }
  rm -f "$out"
  return "$code"
}
V="dem --coverage.enabled=false"
VDB="dem -c vitest.db.config.ts"
PWDB="npx playwright test -c playwright.db.config.ts"
UI=src/modules/contacts/ui
# AC-4: the tail count and the savepoint walk are gone from the module (grep finds nothing, so the step is green).
gone() {
  if grep -rnE "uncheckedOf|mergedInto|savepoint same_number|số của người này chưa tra" src/modules/contacts; then
    echo "DO gone: phép đếm ba số cuối hay vòng savepoint vẫn còn" >&2; return 1
  fi
}
case "${1:-}" in
  E1) $VDB tests/db/$T.db.test.ts -t "câu trả lời bị mất" \
      && $V $UI/erase-item.test.tsx $UI/contacts-door.test.ts -t "câu trả lời bị mất" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "câu trả lời bị mất · Thôi" ;;
  E2) $V src/modules/contacts/contacts-http.test.ts -t "dòng đến hạn" && $VDB tests/db/$T.db.test.ts -t "dòng đến hạn" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "tải lại trang" ;;
  E3) $V $UI/erase-paths.test.tsx \
      && ! grep -n "Reloading the page is not a cell" $UI/erase-paths.test.tsx ;;
  E4) $VDB tests/db/$T.db.test.ts -t "trùng ba số cuối" \
      && $V src/modules/contacts/contacts-http.test.ts -t "trùng ba số cuối" && gone ;;
  E5) $VDB tests/db/$T.db.test.ts -t "mọi liên hệ đã gỡ của một số" && bash db/scripts/cach-ly.sh \
      && $VDB tests/db/bang-quyen.db.test.ts ;;
  E6) $VDB tests/db/$T.db.test.ts -t "xoá hết người được nhắc" && $V $UI/erase-item.test.tsx -t "xoá hết người được nhắc" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "xoá hết người được nhắc" ;;
  E7) $VDB tests/db/$T.db.test.ts -t "dấu không mang dữ liệu" && make ontology \
      && $V tests/$T-mo-hinh.test.ts -t "eraseDueOn" ;;
  E8) $VDB tests/db/$T.db.test.ts -t "ai thấy dòng đến hạn" \
      && $V src/modules/contacts/contacts-http.test.ts -t "ai thấy dòng đến hạn" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "ai thấy dòng đến hạn" ;;
  E10) $PWDB tests/e2e-db/$T.spec.ts --grep "hai khổ|axe" ;;
  *) echo "usage: chay.sh E1..E8 | E10 (E9 is a ui-check)" >&2; exit 2 ;;
esac
