#!/usr/bin/env bash
# Commands of the record chep-cho-khach (roadmap row 16a), one per eval, run from the repository root.
# Usage: bash _acceptance/chep-cho-khach/rang/chay.sh <E-id>. A measure whose test is not written yet exits 1 with
# «chưa dựng», so a missing test never passes. No measure needs a database: the browser steps run on the sample company.
set -euo pipefail
cd "$(dirname "$0")/../../.."
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
unit() { local f="$1"; shift; need "$f"; npx vitest run "$f" --coverage.enabled=false --reporter=verbose "$@"; }
e2e() { need tests/e2e/chep-cho-khach.spec.ts; DATABASE_URL= npx playwright test tests/e2e/chep-cho-khach.spec.ts -g "$1" --reporter=list; }
base() { git merge-base HEAD origin/main; }

case "${1:-}" in
  E1) unit tests/chep-cho-khach-luat-an.test.ts -t "luật ẩn" ;;
  E2) unit tests/chep-cho-khach-luat-an.test.ts -t "nấc tầng" ;;
  E3) unit tests/chep-cho-khach-anh.test.ts ;;
  E4) unit tests/chep-cho-khach-ngan.test.tsx -t "chép" && e2e "chép" ;;
  E5) unit tests/chep-cho-khach-chia-se.test.tsx ;;
  E6)
    if [ -n "$(git diff "$(base)" -- db/migrations)" ]; then echo "migrations changed"; exit 1; fi
    unit tests/chep-cho-khach-ngan.test.tsx -t "không link" && e2e "không link" ;;
  E7)
    unit tests/vong-doi-thao-tac.test.ts
    node -e '
      const d = JSON.parse(require("fs").readFileSync("docs/plan/lo-trinh.json", "utf8"));
      const rows = Array.isArray(d) ? d : d.hang;
      const bad = rows.filter((r) => String(r.ma) === "18" || (r.dung_tren || []).map(String).includes("18"));
      if (bad.length) { console.error("row 18 still in the roadmap: " + bad.map((r) => r.ma).join(",")); process.exit(1); }'
    if grep -q "row 18" ontology/entities/ShareLink.yaml; then echo "ShareLink.yaml still names row 18"; exit 1; fi ;;
  E8) unit tests/chep-cho-khach-trinh-don.test.ts ;;
  E9) e2e "trạng thái" ;;
  E10) unit tests/chep-cho-khach-cua-chep.test.ts && unit tests/chep-cho-khach-ngan.test.tsx -t "không gửi được" ;;
  E11) e2e "đo máy" ;;
  *) echo "usage: chay.sh E1..E11" >&2; exit 2 ;;
esac
