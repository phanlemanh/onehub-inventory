#!/usr/bin/env bash
# The two runs AC-5 compares, on one machine: the scenes of giao-san.ts, then hop-hoi.spec.ts. First with giao-san.ts as it was
# at <base>, then as HEAD has it; nothing else differs. Writes do/bo-nho/{truoc,nay}.json. Needs a clean tree, 34 GB of disk, no
# other test run on the machine, and the lane's names: DB_LANE=<lane> DB_PORT=<port> do-bo-nho.sh <base> <machine name>.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
RANG=_acceptance/bai-kiem-chia-deu-va-dong-cua-so/rang
GOC="${1:?base commit}" MAY="${2:?machine name}"
: "${DB_LANE:?}" "${DB_PORT:?}"
export NO_COLOR=1
unset CI CI_DB_OUT CI_DB_CONTAINER BUOC CO_PHIEN_KHO CO_PHIEN_NUA
TEP=tests/e2e-db/giao-san.ts
[ -z "$(git status --porcelain)" ] || { echo "do-bo-nho.sh: the tree is not clean" >&2; exit 6; }
[ "$(df -g . | awk 'NR==2{print $4}')" -ge 34 ] || { echo "do-bo-nho.sh: under 34 GB of disk" >&2; exit 9; }
pgrep -f "playwright test|vitest" >/dev/null && { echo "do-bo-nho.sh: another test run is on this machine" >&2; exit 10; }
O="$PWD/.acceptance-runs/bai-kiem-chia-deu-va-dong-cua-so/bo-nho-$(date +%H%M%S)"
mkdir -p "$O"
DB_DUNG=0
don() {
  git checkout -q HEAD -- "$TEP"
  if [ "$DB_DUNG" = 1 ]; then make db-down DB_LANE="$DB_LANE" >>"$O/db.log" 2>&1; DB_DUNG=0; fi
}
trap don EXIT
luot() { # <truoc|nay> <the commit whose giao-san.ts runs>
  local T="$O/$1" p ma
  mkdir -p "$T"
  make db-up DB_LANE="$DB_LANE" DB_PORT="$DB_PORT" >>"$O/db.log" 2>&1 || { echo "do-bo-nho.sh: no Postgres" >&2; return 1; }
  DB_DUNG=1
  CI_DB_CONTAINER="onehub-inventory-db-$DB_LANE" CI_DB_OUT="$T/bao-cao" BUOC=chuan-bi make ci-db >"$T/chuan-bi.log" 2>&1 || { tail -5 "$T/chuan-bi.log" >&2; return 1; }
  npx playwright test -c playwright.db.config.ts --project=1440 tests/e2e-db/{giao-ban-phim,giao-doi-tay,giao-khong-gui,giao-xac-nhan,goi-y-tra-loi-can,goi-y-tra-loi-ghi,goi-y-tra-loi-quyen,hom-nay-cuoc-goi,hop-hoi}.spec.ts --reporter=list >"$T/bai.log" 2>&1 &
  p=$!
  python3 "$RANG/do-bo-nho.py" "$p" "$T/bo-nho.tsv" &
  wait "$p"
  ma=$?
  wait
  don
  [ "$ma" -eq 0 ] || { echo "do-bo-nho.sh: the tests of «$1» are red ($ma): $T/bai.log" >&2; return 1; }
  node "$RANG/bo-nho.mjs" --doc "$T" "$2" "$MAY" >"$O/$1.json"
}
git show "$GOC:$TEP" >"$TEP"
luot truoc "$(git rev-parse "$GOC")" || exit 1
sleep 30
luot nay "$(git rev-parse HEAD)" || exit 1
mkdir -p "$RANG/../do/bo-nho"
cp "$O/truoc.json" "$O/nay.json" "$RANG/../do/bo-nho/"
echo "do-bo-nho.sh: ok, $O"
