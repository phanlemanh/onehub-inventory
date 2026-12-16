#!/usr/bin/env bash
# Grading commands of sua-go-xoa-du-lieu (row 18b), one case per eval id. Each case fails on zero tests run.
# Written at the scope gate: the test files named here are written in S3; until then every case fails.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-xb}" DB_PORT="${DB_PORT:-5599}"
T=sua-go-xoa-du-lieu
# Vitest exits 0 when -t matches no case, so a renamed case would leave a green step that measured nothing (S4-r6 t8).
# Each step therefore writes its results beside the other runs, and dem-ca.mjs asks every file the step names for at
# least one passed case.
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
# Browser specs without a database run as CI does: DATABASE_URL empty, two workers (batch rule).
PW="env DATABASE_URL= npx playwright test --workers=2"
PWDB="npx playwright test -c playwright.db.config.ts"
case "${1:-}" in
  E1) $V src/modules/contacts/erase.test.ts -t "xoá tên và số" \
      && $V src/modules/contacts/ui/contacts-door.test.ts src/modules/contacts/ui/erase-item.test.tsx \
      -t "erased|could not be read|whole number: the lookup posts|control: a number kept" \
      && $V src/modules/contacts/ui/erase-item.test.tsx src/modules/contacts/ui/owner-part.test.tsx -t "đã xoá ở nơi khác" \
      && $V src/modules/contacts/ui/erase-item.test.tsx -t "còn liên hệ cùng số" \
      && $V src/modules/contacts/ui/erase-paths.test.tsx \
      && $V tests/data-region-muted.test.tsx \
      && $V src/modules/contacts/ui/erase-dialog.test.tsx -t "call-notes reminder|expired|fault|merged meanwhile|after a conflict" \
      && $V tests/form-dialog.test.tsx src/modules/contacts/ui/erase-dialog.test.tsx -t "Enter" \
      && $VDB tests/db/$T.db.test.ts -t "xoá tên và số|đã gỡ" \
      && $PW tests/e2e/$T.spec.ts --grep "xoá tên và số" && $PWDB tests/e2e-db/$T.spec.ts --grep "xoá tên và số|đã gỡ" ;;
  E2) $VDB tests/db/$T.db.test.ts -t "lịch sử vẫn đúng" && $PWDB tests/e2e-db/$T.spec.ts --grep "lịch sử vẫn đúng" ;;
  E3) $V src/modules/contacts/erase.test.ts src/modules/contacts/erase-chain.test.ts src/modules/contacts/contacts-http.test.ts -t "chuỗi gộp|đã xoá" \
      && $VDB tests/db/$T.db.test.ts -t "chuỗi gộp|khoá sau khi xoá" ;;
  E4) $VDB tests/db/$T.db.test.ts -t "ai xoá được tên và số" && $PWDB tests/e2e-db/$T.spec.ts --grep "ai xoá được tên và số" \
      && $V tests/$T-mo-hinh.test.ts -t "eraseContactPersonalData" ;;
  E5) $V src/modules/contacts/erase.test.ts -t "dấu vết" && $VDB tests/db/$T.db.test.ts -t "dấu vết" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "dấu vết" ;;
  E6) $V src/modules/contacts/contacts-http.test.ts -t "sửa" \
      && $V src/modules/contacts/ui/owner-part.test.tsx -t "a revealed number is not kept|after a conflict|a conflict that could not be read" \
      && $V src/modules/contacts/ui/owner-door.test.ts -t "could not be read" && $PW tests/e2e/$T.spec.ts --grep "sửa chủ nhà" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "sửa chủ nhà" ;;
  E7) $V src/modules/listings/remove.test.ts -t "xoá căn" \
      && $V tests/ho-so-lan-chao-dang-xem.test.tsx src/modules/listings/ui/record-parts/more.test.ts \
      src/modules/listings/ui/listing-cell-edit.test.tsx -t "bản vừa lưu" && $VDB tests/db/$T.db.test.ts -t "xoá căn" \
      && $PW tests/e2e/$T.spec.ts --grep "xoá căn" && $PWDB tests/e2e-db/$T.spec.ts --grep "xoá căn" ;;
  E8) $VDB tests/db/$T.db.test.ts -t "căn đã xoá" && $PWDB tests/e2e-db/$T.spec.ts --grep "căn đã xoá" ;;
  E9) $V src/modules/listings/remove.test.ts -t "căn nào xoá được" \
      && $V src/modules/listings/inventory-read.test.ts src/modules/listings/ui/record-parts/more.test.ts tests/inventory-page.test.tsx \
      -t "ai xoá được căn" && $V tests/ho-so-lan-chao-dang-xem.test.tsx -t "lần chào đang xem" && $VDB tests/db/$T.db.test.ts -t "ai xoá được căn|căn nào xoá được" \
      && $PWDB tests/e2e-db/$T.spec.ts --grep "ai xoá được căn" && $V tests/$T-mo-hinh.test.ts -t "removeListing" ;;
  E10) $PW tests/e2e/$T.spec.ts --grep "bốn khổ|axe" && python3 tools/proof_gate/check.py --root . ;;
  E12) bash db/scripts/cach-ly.sh && $VDB tests/db/$T.db.test.ts -t "sàn khác" \
      && $V tests/so-chu-nha-ra-ngoai.test.ts tests/product-invariants.test.ts ;;
  E13) make ontology && $V tests/$T-mo-hinh.test.ts src/modules/identity/permission-table.test.ts tests/vai-man-nut-sinh.test.ts \
      tests/vong-doi-thao-tac.test.ts tests/boundaries.test.ts && $VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts \
      tests/db/khoa-ban-giao.db.test.ts tests/db/khoa-ban-giao-pha.db.test.ts \
      tests/db/dang-nhap.db.test.ts tests/db/lich-su-muc-thue-phi.db.test.ts ;;
  *) echo "usage: chay.sh E1..E10 | E12 | E13" >&2; exit 2 ;;
esac
