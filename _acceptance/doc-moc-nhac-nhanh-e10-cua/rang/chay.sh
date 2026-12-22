#!/usr/bin/env bash
# Commands of the record doc-moc-nhac-nhanh-e10-cua, one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/doc-moc-nhac-nhanh-e10-cua/rang/chay.sh <group>  ·  --list prints the groups.
# DB groups need DB_LANE and DB_PORT of the lane's Postgres (lane C: DB_LANE=c DB_PORT=5581); no .env value is read here.
set -euo pipefail
cd "$(dirname "$0")/../../.."
NHOM="moi-luat e10 doc-trang-thai cach-ly bang-quyen"
need_db() { [ -n "${DB_LANE:-}" ] && [ -n "${DB_PORT:-}" ] || { echo "chay.sh: đặt DB_LANE và DB_PORT của dãy" >&2; exit 2; }; }
case "${1:-}" in
  --list) echo "$NHOM" ;;
  moi-luat) need_db; exec npx vitest run -c vitest.db.config.ts tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts --reporter=verbose ;;
  e10) need_db; exec npx vitest run -c vitest.db.config.ts tests/db/nhac-coc-tam-ngung-gia.db.test.ts --reporter=verbose --silent=false ;;
  cach-ly) need_db; exec bash db/scripts/cach-ly.sh ;;
  doc-trang-thai) need_db; exec npx vitest run -c vitest.db.config.ts tests/db/doc-trang-thai-lateral.db.test.ts --reporter=verbose ;;
  bang-quyen) need_db; exec npx vitest run -c vitest.db.config.ts tests/db/bang-quyen.db.test.ts --reporter=verbose ;;
  *) echo "chay.sh: nhóm không có: '${1:-}' (có: $NHOM)" >&2; exit 2 ;;
esac
