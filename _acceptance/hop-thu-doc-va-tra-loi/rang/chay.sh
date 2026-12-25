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
# loc "a|b" FILE...: only the cases of these names. A filter that fits no case leaves vitest green, so every name and every
# file has to show a case that passed.
loc() {
  local names=$1 out part missing=0
  shift
  out=$(mktemp)
  NO_COLOR=1 $VDB "$@" -t "$names" --reporter=verbose | tee "$out" || { rm -f "$out"; return 1; }
  local IFS='|'
  for part in $names; do
    grep -F "✓" "$out" | grep -qF "$part" || { echo "no case is named «$part»" >&2; missing=1; }
  done
  for part in "$@"; do
    grep -F "✓" "$out" | grep -qF "$part" || { echo "the filter «$names» runs no case of $part" >&2; missing=1; }
  done
  rm -f "$out"
  return "$missing"
}
canh() { $PW "tests/e2e-db/hop-thu-$2.spec.ts" --grep "$1 · " && node "$R/pha.mjs" "$1"; }
case "${1:-}" in
  E1) $V $S/message-queue.test.ts $S/zalo-adapter.test.ts $S/channel-runner.test.ts $S/product-client.test.ts \
      $M/service-request.test.ts $M/service-http.test.ts \
      && loc "tin toi|mat ket noi" tests/db/hop-thu-viec.db.test.ts && canh E1 tin-toi ;;
  E2) $V $M/ui/inbox/use-inbox.test.tsx $M/ui/inbox/copy.test.ts $M/ui/inbox/conversation-list.test.tsx \
      && loc "tin toi|ngay va han|tim chu nha" tests/db/hop-thu-viec.db.test.ts tests/db/hop-thu-api.db.test.ts \
      && canh E2 tim ;;
  E3) $V $M/ui/inbox/use-inbox.test.tsx $M/inbox-http.test.ts src/modules/identity/permissions.test.ts src/modules/identity/permission-table.test.ts \
      && $VDB tests/db/hop-thu.db.test.ts tests/db/hop-thu-api.db.test.ts tests/db/bang-quyen.db.test.ts \
      tests/db/bang-quyen-api.db.test.ts \
      && loc "a locked person|a removed person|what would refuse the press" tests/db/hop-thu-viec.db.test.ts \
      && bash db/scripts/cach-ly.sh && canh E3 quyen ;;
  E4) $V $M/ui/inbox/write-box.test.tsx $M/ui/inbox/use-inbox.test.tsx $M/ui/inbox/drafts.test.tsx $M/ui/inbox/inbox-screen.test.tsx \
      && loc "ten nguoi viet" tests/db/hop-thu.db.test.ts && canh E4 gui ;;
  E5) $V $S/task-table.test.ts $S/service-loop.test.ts $S/zalo-adapter.test.ts $M/service-request.test.ts \
      && loc "nhieu nhat mot lan|cung luc" tests/db/hop-thu-viec.db.test.ts && canh E5 khong-di ;;
  E6) $V $M/ui/inbox/use-inbox.test.tsx && loc "Xong" tests/db/hop-thu-viec.db.test.ts && canh E6 xong-ghi-chu ;;
  E7) loc "tin di va ghi chu" tests/db/hop-thu.db.test.ts && canh E7 xong-ghi-chu ;;
  E8) $VDB tests/db/zalo-cua-san.db.test.ts && canh E8 ket-noi ;;
  # The breaks of «only the task table sends» are cases of that test itself.
  E9) $V tests/zalo-khong-gui.test.ts $S/log.test.ts $S/fault.test.ts \
      && loc "theo lien he|vai cua dich vu|ngay va han" tests/db/hop-thu.db.test.ts tests/db/hop-thu-viec.db.test.ts \
      && $VDB tests/db/xoa-du-lieu-khong-sot.db.test.ts && canh E9 du-lieu ;;
  E10) $V $M/ui $M/conversation.test.ts src/components/templates/fill-frame.test.tsx tests/hop-thu-trang.test.tsx \
      tests/ap-0312/thanh-duoi-vai.test.ts tests/mot-cho-cai-dat.test.ts tests/cot-trai-mot-kieu.test.tsx \
      && loc "no number of an owner is in what goes to the screen" tests/db/hop-thu-api.db.test.ts \
      && npx playwright test tests/e2e/hop-thu.spec.ts \
      && python3 tools/proof_gate/check.py --root . && make ontology && node "$R/pha.mjs" E10 ;;
  E11) $V tests/hop-thu-thu-that.test.ts && node "$R/doc-thu-that.mjs" ;;
  E12) $V src/modules/listings/kept-units.test.ts $M/ui/inbox/drafts.test.tsx $M/ui/inbox/use-inbox.test.tsx $M/ui/inbox/inbox-screen.test.tsx $M/inbox-http.test.ts \
      tests/bao-doi-phien.test.tsx tests/hop-thu-chu-the.test.tsx \
      && canh E12 can ;;
  # The frames E10U judges.
  anh) HOP_THU_ANH="$PWD/.acceptance-runs/hop-thu-doc-va-tra-loi/e10u" ZALO_RANG=anh.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  # The trial of E11 with the fake Zalo, whole and then without the cause of each step on the screen.
  dien-lai) node "$R/thu-that.mjs" dien-lai ;;
  *) echo "usage: chay.sh E1..E12 | anh | dien-lai (E10U is a ui-check)" >&2; exit 2 ;;
esac
