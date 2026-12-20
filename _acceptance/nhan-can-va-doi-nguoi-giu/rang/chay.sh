#!/usr/bin/env bash
# NHÁP — grading commands of nhan-can-va-doi-nguoi-giu (row 18d), one case per eval id. Each case fails on zero tests run.
# Written at the scope gate: the test files named here are written in S3; until then every case fails.
# On opening the row: copy dem-ca.mjs from _acceptance/sua-go-xoa-du-lieu/rang/ and set DB_LANE/DB_PORT from the batch.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-ntg}" DB_PORT="${DB_PORT:-5640}"
T=nhan-can-va-doi-nguoi-giu
F=nhan-can-doi-nguoi-giu
dem() {
  mkdir -p ".acceptance-runs/$T"
  local out; out="$(mktemp ".acceptance-runs/$T/dem-ca-XXXXXX")"
  local code=0
  npx vitest run "$@" --reporter=verbose --reporter=json --outputFile.json="$out" || code=$?
  [ "$code" -eq 0 ] && { node "_acceptance/$T/rang/dem-ca.mjs" "$out" "$@" || code=$?; }
  rm -f "$out"
  return "$code"
}
# E13 reads two files a build writes out of git (design/screens.yaml, design/role-screen-buttons.md); make e2e writes them
# again while it runs, and grading runs E13 beside E14 (S4-r1: E13 read a half-written table). So their two tests run in
# a copy of the graded commit (E13_REF, HEAD by default) whose derived files that commit's own tools write.
snap() {
  local s=".acceptance-runs/$T/e13-snap" ref="${E13_REF:-HEAD}"
  rm -rf "$s" && mkdir -p "$s"
  git archive "$ref" | tar -x -C "$s" --exclude='_acceptance/*/evidence/*'
  ln -s "$PWD/node_modules" "$s/node_modules"
  node "$s/tools/design-assembly/derived.mjs" --quiet --target "$s" \
    && python3 "$s/tools/coverage_matrix/buttons.py" --root "$s" > /dev/null \
    && (cd "$s" && dem --coverage.enabled=false "$@")
}
# E12 and the tests/db step of E15 take turns on the isolation runner (rang/khoa.sh, S4-r2).
. "_acceptance/$T/rang/khoa.sh"
V="dem --coverage.enabled=false"
VDB="dem -c vitest.db.config.ts"
PW="env DATABASE_URL= npx playwright test --workers=2"
PWDB="npx playwright test -c playwright.db.config.ts"
# A browser step with a --grep: the same run, also writing Playwright's JSON report, then every name the grep alternates
# must have a passed case (S4-r2 #3). The configuration's own reporters (list, gac-hydration) are kept.
pwdem() {
  mkdir -p ".acceptance-runs/$T"
  local out; out="$(mktemp ".acceptance-runs/$T/pw-XXXXXX")"
  local code=0
  PLAYWRIGHT_JSON_OUTPUT_NAME="$out" "$@" --reporter=list,./tests/e2e/gac-hydration.ts,json || code=$?
  [ "$code" -eq 0 ] && { node "_acceptance/$T/rang/dem-ca.mjs" --pw "$out" "$@" || code=$?; }
  rm -f "$out"
  return "$code"
}
case "${1:-}" in
  E1) $V src/modules/listings/keeper.test.ts -t "nhan-can" && $VDB tests/db/$F.db.test.ts -t "nhan-can" \
      && $VDB tests/db/$F-pha.db.test.ts -t "pha-thu-nhan-de-nguoi-giu" ;;
  E2) pwdem $PWDB tests/e2e-db/$F.spec.ts --grep "nhan-can-tren-man" ;;
  E3) $VDB tests/db/$F.db.test.ts -t "hai-nguoi-cung-nhan" && $VDB tests/db/$F-pha.db.test.ts -t "pha-thu-khong-khoa-dong" ;;
  E4) pwdem $PWDB tests/e2e-db/$F.spec.ts --grep "nhan-can-tre:" ;;
  E5) $V src/modules/listings/keeper.test.ts -t "doi-nguoi-giu" \
      && $VDB tests/db/$F.db.test.ts -t "doi-nguoi-giu|doi-tu-ban-cu" && $VDB tests/db/$F-pha.db.test.ts -t "pha-thu-doi-bo-from" ;;
  # E6 and E9: the two cases the spec skips by design at 414 and 1024 (row 18d) are measured at 1440 and 360 only.
  E6) DEM_KHO="doi-nguoi-giu-tu-choi=1440,360" pwdem $PWDB tests/e2e-db/$F.spec.ts --grep "doi-nguoi-giu-tren-man|doi-nguoi-giu-xung-dot|doi-nguoi-giu-tu-choi|het-dau-chu" ;;
  E7) $VDB tests/db/$F.db.test.ts -t "quyen-theo-nguoi-giu" ;;
  E8) $VDB tests/db/$F.db.test.ts -t "ai-lam-duoc|chan-sua-thang|cach-ly-nguoi-giu|chot-050-nguoi-giu" \
      && $VDB tests/db/$F-pha.db.test.ts -t "pha-thu-bo-trigger|pha-thu-nguoi-nhan-da-khoa" ;;
  E9) DEM_KHO="nut-theo-vai=1440,360" pwdem $PWDB tests/e2e-db/$F.spec.ts --grep "nut-theo-vai" ;;
  E10) $VDB tests/db/$F.db.test.ts -t "lich-su-nguoi-giu|hoan-tac-giu-can-da-doi" \
      && $V src/modules/listings/ui/history-copy.test.ts -t "KeeperChanged" && pwdem $PWDB tests/e2e-db/$F.spec.ts --grep "lich-su-tren-man" ;;
  # proof_gate reads design/intake.yaml, a derived file out of git: a fresh checkout has it only after make e2e or
  # design-assembly wrote it, so E11 depended on another eval running first (trial 9e0be83f1). Write it here, as snap does.
  E11) $PW tests/e2e/$F.spec.ts --grep "bon-kho-sang-toi|axe" && node tools/design-assembly/derived.mjs --quiet --target . \
      && python3 tools/proof_gate/check.py --root . ;;
  E12) mot_luot bash db/scripts/cach-ly.sh && $V tests/product-invariants.test.ts ;;
  E13) make ontology && $V src/modules/identity/permission-table.test.ts tests/boundaries.test.ts \
      && snap tests/vai-man-nut-sinh.test.ts tests/vong-doi-thao-tac.test.ts && $VDB tests/db/bang-quyen.db.test.ts tests/db/bang-quyen-api.db.test.ts \
      tests/db/khoa-ban-giao.db.test.ts tests/db/khoa-ban-giao-pha.db.test.ts ;;
  # E15 compares with a base: GOC_18D=<commit> when the row is pinned on a tree with other rows merged in (G 20/12,
  # rule 44, as DT-7: the lines those rows changed are not 18d's); unset keeps merge-base with origin/main.
  E15) if [ -n "${GOC_18D:-}" ]; then export BASE="$GOC_18D"; fi
      echo "E15 gốc: $(git rev-parse "${BASE:-$(git merge-base HEAD origin/main)}")"
      mot_luot $VDB tests/db && $PWDB tests/e2e-db && node "_acceptance/$T/rang/chi-mot-ky-vong.mjs" ;;
  *) echo "usage: chay.sh E1..E13 | E15 (E14 runs through config:executors.script.e2e)" >&2; exit 2 ;;
esac
