#!/usr/bin/env bash
# Commands of the record chep-cho-khach (roadmap row 16a), one per eval, run from the repository root.
# Usage: bash _acceptance/chep-cho-khach/rang/chay.sh <E-id>. A measure whose test is not written yet exits 1 with
# «chưa dựng», so a missing test never passes. No measure needs a database: the browser steps run on the sample company.
set -euo pipefail
cd "$(dirname "$0")/../../.."
need() { for f in "$@"; do [ -f "$f" ] || { echo "chưa dựng: $f"; exit 1; }; done; }
unit() { local f="$1"; shift; need "$f"; npx vitest run "$f" --coverage.enabled=false --reporter=verbose "$@"; }
e2e() { need tests/e2e/chep-cho-khach.spec.ts; DATABASE_URL= npx playwright test tests/e2e/chep-cho-khach.spec.ts -g "$1" --reporter=list; }
# AC-6 measured on fixed facts, not on a branch point (which turns empty once the row is merged): migration 029 keeps
# the bytes it had when the row opened, and it stays the only migration that names the send table.
SENDS_029_SHA256=f8cc386a0200bf249d73fbfc3e74bb7c3926a083cbdbaa78e555ed91a31ccb51

case "${1:-}" in
  E1) unit tests/chep-cho-khach-luat-an.test.ts -t "luật ẩn" ;;
  E2) unit tests/chep-cho-khach-luat-an.test.ts -t "nấc tầng" ;;
  E3) unit tests/chep-cho-khach-anh.test.ts ;;
  E4) unit tests/chep-cho-khach-ngan.test.tsx -t "chép" && e2e "chép" ;;
  E5) unit tests/chep-cho-khach-chia-se.test.tsx ;;
  E6)
    got="$(shasum -a 256 db/migrations/029_lan_gui.sql | cut -d' ' -f1)"
    [ "$got" = "$SENDS_029_SHA256" ] || { echo "migration 029 changed: $got"; exit 1; }
    others="$(grep -l "share_send\|share_link" db/migrations/*.sql | grep -v 029_lan_gui.sql || true)"
    [ -z "$others" ] || { echo "another migration touches the send table: $others"; exit 1; }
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
  # E9 is the person's eye: the run leaves one picture per state at 360 and 1440 in the record's evidence folder.
  E9) mkdir -p _acceptance/chep-cho-khach/evidence
      CHEP_CHUP="$PWD/_acceptance/chep-cho-khach/evidence" e2e "trạng thái" ;;
  E10) unit tests/chep-cho-khach-cua-chep.test.ts && unit tests/chep-cho-khach-ngan.test.tsx -t "không gửi được" ;;
  E11) e2e "đo máy" ;;
  E12) unit tests/chep-cho-khach-ngan.test.tsx -t "ảnh gửi kèm" ;;
  *) echo "usage: chay.sh E1..E12" >&2; exit 2 ;;
esac
