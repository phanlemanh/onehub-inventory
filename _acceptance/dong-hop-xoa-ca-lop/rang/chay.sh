#!/usr/bin/env bash
# Grading commands of dong-hop-xoa-ca-lop (row 18f), one case per eval id. Each vitest step fails on zero tests run
# (dem-ca.mjs, copied from row 18e). Written at S1: the test files named here are written in S3; until then every case
# fails.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5584}"
T=dong-hop-xoa-ca-lop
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
TABLE=$UI/dong-hop-xoa.test.tsx
case "${1:-}" in
  E1) $V $TABLE -t "mất · đã xoá · hết người" ;;
  E2) $V $TABLE -t "mất · đã xoá · còn người" ;;
  E3) $V $TABLE -t "mất trên đường đi|lỗi máy chủ" ;;
  E4) $V $TABLE -t "lúc còn treo" ;;
  E5) $V $TABLE -t "phép hỏi không trả lời|lúc đang hỏi" ;;
  E6) $V src/modules/contacts/contacts-http.test.ts -t "hỏi đã xoá chưa" \
      && $VDB tests/db/dong-hop-xoa.db.test.ts -t "hỏi đã xoá chưa" \
      && $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "hỏi đã xoá chưa" ;;
  E7) $V $TABLE tests/dong-hop-xoa-mo-hinh.test.ts ;;
  E7-do) node "_acceptance/$T/rang/do-tren-main.mjs" ;;
  E8) $V $TABLE -t "bốn đường đóng" ;;
  E9) node "_acceptance/$T/rang/khong-noi.mjs" \
      && $V $UI/erase-paths.test.tsx $UI/erase-item.test.tsx $UI/erase-dialog.test.tsx $UI/contacts-door.test.ts \
            tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts tests/sua-go-xoa-du-lieu-mo-hinh.test.ts \
      && $PWDB tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts tests/e2e-db/sua-go-xoa-du-lieu.spec.ts ;;
  E10) $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "ô gốc" ;;
  E14) $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "còn người đến hạn" ;;
  E15) $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "không tới máy chủ" ;;
  E17) $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "chưa rõ|đóng lúc đang hỏi" ;;
  E18) $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "đóng lúc còn treo" ;;
  E12) $PWDB tests/e2e-db/dong-hop-xoa.spec.ts --grep "hai khổ|axe" ;;
  *) echo "usage: chay.sh E1..E10 | E12 | E14 | E15 | E17 | E18 | E7-do (E11 is a ui-check, E13 the template check)" >&2; exit 2 ;;
esac
