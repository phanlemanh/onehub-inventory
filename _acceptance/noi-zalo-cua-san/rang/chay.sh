#!/usr/bin/env bash
# Grading commands of noi-zalo-cua-san (row ZL-1), one case for each eval that is a script. Each case runs the measure,
# then its red side: pha.mjs breaks the product in a copy of the tree and asks for the pinned message.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}"
R=_acceptance/noi-zalo-cua-san/rang
V="npx vitest run --coverage.enabled=false"
VDB="npx vitest run -c vitest.db.config.ts"
PW="npx playwright test -c playwright.db.config.ts tests/e2e-db/zalo-cua-san.spec.ts"
canh() { $PW --project=1440 --grep "$1 · " && node "$R/pha.mjs" "$1"; }
case "${1:-}" in
  E1 | E2 | E5 | E6) canh "$1" ;;
  E3) $V services/zalo/test/zalo-adapter.test.ts && canh E3 ;;
  # The three-minute stop and the lost product run on the real clock, here only.
  E4) ZALO_DONG_HO_THAT=1 canh E4 ;;
  E7) $V src/modules/messaging/service-http.test.ts src/modules/messaging/channel-http.test.ts \
      && $VDB tests/db/zalo-cua-san.db.test.ts tests/db/zalo-cua-san-api.db.test.ts tests/db/bang-quyen.db.test.ts \
      && bash db/scripts/cach-ly.sh && canh E7 ;;
  E8) $V services/zalo/test/key-file.test.ts services/zalo/test/config.test.ts services/zalo/test/main.test.ts \
      && canh E8 ;;
  # The four breaks of this rule are cases of the test itself. The real library must be installed to pass.
  E9) ZALO_LIBRARY_REQUIRED=1 $V tests/zalo-khong-gui.test.ts services/zalo/test/main.test.ts ;;
  E10) $PW --grep "E10 · " && python3 tools/proof_gate/check.py --root . && make ontology && node "$R/pha.mjs" E10 ;;
  E12) node "$R/doc-thu-that.mjs" ;;
  # The trial of E12 with the fake Zalo, whole and then without the cause of each step on the screen.
  dien-lai) node "$R/thu-that.mjs" dien-lai ;;
  # The frames E10U judges.
  anh) ZALO_ANH_DIR=.acceptance-runs/noi-zalo-cua-san/e10u $PW --grep "mọi trạng thái" --project=360 --project=1440 ;;
  # The pictures beside the reference screen, for chung-minh-man.md.
  canh) CANH_ANH="$PWD/_acceptance/noi-zalo-cua-san/evidence" $PW --grep "ảnh cạnh màn mẫu" ;;
  *) echo "usage: chay.sh E1..E10 | E12 | dien-lai | anh | canh (E10U is a ui-check, E11 is config:executors.design.khuon)" >&2; exit 2 ;;
esac
