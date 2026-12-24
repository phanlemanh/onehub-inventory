#!/usr/bin/env bash
# Grading commands of hop-thu-doc-va-tra-loi (row ZL-2), one case for each eval that is a script. Each case runs the
# measure, then its red side: pha.mjs breaks the product in a copy of the tree and asks for the pinned message.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-zl2}" DB_PORT="${DB_PORT:-5596}"
R=_acceptance/hop-thu-doc-va-tra-loi/rang
M=src/modules/messaging
S=services/zalo/test
V="npx vitest run --coverage.enabled=false"
VDB="npx vitest run -c vitest.db.config.ts"
PW="npx playwright test -c playwright.db.config.ts --project=1440"
canh() { $PW "tests/e2e-db/hop-thu-$2.spec.ts" --grep "$1 · " && node "$R/pha.mjs" "$1"; }
case "${1:-}" in
  E1) $V $S/message-queue.test.ts $S/zalo-adapter.test.ts $S/channel-runner.test.ts $S/product-client.test.ts \
      $M/service-request.test.ts $M/service-http.test.ts \
      && $VDB tests/db/hop-thu-viec.db.test.ts -t "tin toi|mat ket noi" && canh E1 tin-toi ;;
  E2) $VDB tests/db/hop-thu-viec.db.test.ts tests/db/hop-thu-api.db.test.ts -t "tin toi|ngay va han|tim chu nha" \
      && canh E2 tim ;;
  E3) $V $M/inbox-http.test.ts src/modules/identity/permissions.test.ts src/modules/identity/permission-table.test.ts \
      && $VDB tests/db/hop-thu.db.test.ts tests/db/hop-thu-api.db.test.ts tests/db/bang-quyen.db.test.ts \
      tests/db/bang-quyen-api.db.test.ts && bash db/scripts/cach-ly.sh && canh E3 quyen ;;
  E4) $V $M/ui/inbox/write-box.test.tsx $M/ui/inbox/use-inbox.test.tsx $M/ui/inbox/inbox-screen.test.tsx && canh E4 gui ;;
  E5) $V $S/task-table.test.ts $S/service-loop.test.ts $S/zalo-adapter.test.ts \
      && $VDB tests/db/hop-thu-viec.db.test.ts -t "nhieu nhat mot lan|cung luc" && canh E5 khong-di ;;
  E6) $VDB tests/db/hop-thu-viec.db.test.ts -t "Xong" && canh E6 xong-ghi-chu ;;
  E7) $VDB tests/db/hop-thu.db.test.ts -t "tin di va ghi chu" && canh E7 xong-ghi-chu ;;
  E8) $VDB tests/db/zalo-cua-san.db.test.ts && canh E8 ket-noi ;;
  # The breaks of «only the task table sends» are cases of that test itself.
  E9) $V tests/zalo-khong-gui.test.ts $S/log.test.ts $S/fault.test.ts \
      && $VDB tests/db/hop-thu.db.test.ts tests/db/hop-thu-viec.db.test.ts tests/db/xoa-du-lieu-khong-sot.db.test.ts \
        -t "theo lien he|vai cua dich vu|ngay va han|xoa" && canh E9 du-lieu ;;
  E10) $V $M/ui $M/conversation.test.ts src/components/templates/fill-frame.test.tsx tests/hop-thu-trang.test.tsx tests/permission-page.test.tsx \
      && npx playwright test tests/e2e/hop-thu.spec.ts \
      && python3 tools/proof_gate/check.py --root . && make ontology && node "$R/pha.mjs" E10 ;;
  E11) $V tests/hop-thu-thu-that.test.ts && node "$R/doc-thu-that.mjs" ;;
  E12) $V src/modules/listings/kept-units.test.ts && canh E12 can ;;
  # The frames E10U judges.
  anh) HOP_THU_ANH="$PWD/.acceptance-runs/hop-thu-doc-va-tra-loi/e10u" ZALO_RANG=anh.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  # The trial of E11 with the fake Zalo, whole and then without the cause of each step on the screen.
  dien-lai) node "$R/thu-that.mjs" dien-lai ;;
  *) echo "usage: chay.sh E1..E12 | anh | dien-lai (E10U is a ui-check)" >&2; exit 2 ;;
esac
