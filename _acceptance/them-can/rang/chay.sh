#!/usr/bin/env bash
# Commands of the record them-can (roadmap row 12), one per eval, run from the repository root.
# Usage: bash _acceptance/them-can/rang/chay.sh <E-id>
# Database measures always run on lane P (DB_LANE=p, DB_PORT=5573). A measure whose test is not written yet exits 1
# with «chưa dựng», so a missing test can never pass.
set -euo pipefail
cd "$(dirname "$0")/../../.."

export DB_LANE="${DB_LANE:-p}" DB_PORT="${DB_PORT:-5573}"
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
unit() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
db() { need tests/db/them-can.db.test.ts; npx vitest run -c vitest.db.config.ts tests/db/them-can.db.test.ts -t "$1" --reporter=verbose; }
e2e() { need tests/e2e-db/them-can.spec.ts; npx playwright test -c playwright.db.config.ts tests/e2e-db/them-can.spec.ts -g "$1" --reporter=list; }

case "${1:-}" in
  E1) db "them mot can" ;;
  E2) e2e "them can tren man" ;;
  E3) db "tra ma" ;;
  E4) db "da co tin" ;;
  E5) e2e "da co tin tren man" ;;
  E6) db "can tay" ;;
  E7) e2e "ma tran gia tri" ;;
  E8) db "vai va san" ;;
  E9) e2e "nut theo vai" ;;
  E10) need tests/them-can-kiem.test.ts; unit tests/them-can-kiem.test.ts && e2e "loi va mat mang" ;;
  E11) db "gan sang can khac tu can cho" && e2e "gan-sang-can-khac-tren-man" ;;
  E13) e2e "ban phim" ;;
  E16) make -s ontology && grep -q '^| `Catalog`' ontology/glossary.md && unit tests/them-can-mo-hinh.test.ts ;;
  E17) need tests/them-can-gan-dung.test.ts; unit tests/them-can-gan-dung.test.ts && db "gan dung" ;;
  E18) db "lan chao truoc" && db "mac dinh lay lai" && e2e "lan truoc" ;;
  E19) e2e "con thieu sau khi luu" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
