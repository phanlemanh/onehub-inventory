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
  # DEM_RA=<path> keeps the step's JSON results there for a later join (E15 in pieces); otherwise they are removed.
  local out; out="${DEM_RA:-$(mktemp ".acceptance-runs/$T/dem-ca-XXXXXX")}"
  local code=0
  npx vitest run "$@" --reporter=verbose --reporter=json --outputFile.json="$out" || code=$?
  [ "$code" -eq 0 ] && { node "_acceptance/$T/rang/dem-ca.mjs" "$out" "$@" || code=$?; }
  [ -n "${DEM_RA:-}" ] || rm -f "$out"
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
# E15 in pieces (G 20/12, rule 44: how it runs changes, what it measures does not). E15_CHIA=<n> runs the tests/db step
# on this lane as before, and the tests/e2e-db step as n Playwright shards at once, each on its own Postgres lane. The
# first shard goes through the batch's may-phu runner, which sends it to the helper slot this lane holds, or runs it
# here when the lane holds none; E15_MAY_PHU=<path> names the runner, empty runs every shard here. No machine is named.
# E15_TRONG_SO=<w1:w2…> weighs the shards by test count (Playwright's PWTEST_SHARD_WEIGHTS), the same for every shard,
# so pieces end near the same time: the skipped cases sit early in the list (trial 18:56Z: shard 1 26′, shard 2 45′).
# The shards' JSON reports are joined against the full list of the same command (rang/gop-manh.mjs): every listed test
# in some shard, none red. Then chi-mot-ky-vong runs once, as before. Every step runs even when another is red.
# The tests/db step runs in two turns under the same lock (G 21/12, rule 44): every file but the two that start the whole
# isolation runner themselves (CACH_LY_RIENG), beside the shards; then those two alone, once the shards have ended and
# the machine is lighter, with its load written to the log first (round-6 trial: E9b passed 70 cases in ~171 s on a
# quiet machine and ran past its 300 s limit at load 12–13). rang/gop-db.mjs joins the two turns against vitest's own
# list of tests/db files: every file in exactly one turn, every case of both turns passed, the total case count printed.
may_phu_tim() {
  local goc; goc="$(cd "$(git rev-parse --path-format=absolute --git-common-dir)/.." && pwd)"
  ls "$goc"/.acceptance-runs/*/loi/may-phu.mjs 2>/dev/null | head -1 || true # none found: run every shard here
}
lan_rieng() { # <lane> <port> <command…>: a Postgres lane of its own for one shard here, removed when it ends
  local lane="$1" port="$2"; shift 2
  DB_LANE="$lane" DB_PORT="$port" make db-down > /dev/null 2>&1 || true
  DB_LANE="$lane" DB_PORT="$port" make db-up > /dev/null || return 1
  local code=0
  DB_LANE="$lane" DB_PORT="$port" "$@" || code=$?
  DB_LANE="$lane" DB_PORT="$port" make db-down > /dev/null || true
  return "$code"
}
e15_chia() {
  local n="$1" D=".acceptance-runs/$T/e15-chia" mp i code=0
  mp="${E15_MAY_PHU-$(may_phu_tim)}"
  rm -rf "$D" && mkdir -p "$D"
  PLAYWRIGHT_JSON_OUTPUT_NAME="$D/danh-sach.json" $PWDB tests/e2e-db --list --reporter=json > /dev/null 2>&1 || {
    echo "e15-chia: không liệt kê được tests/e2e-db" >&2; return 1; }
  npx vitest list -c vitest.db.config.ts tests/db --filesOnly --json="$D/db-tep.json" > /dev/null 2>&1 || {
    echo "e15-chia: không liệt kê được tệp tests/db" >&2; return 1; }
  local rieng=(tests/db/cach-ly.db.test.ts tests/db/cach-ly-hai-luot.db.test.ts) bo=() f
  for f in "${rieng[@]}"; do bo+=(--exclude "$f"); done
  local pids=() names=()
  ( DEM_RA="$D/db-1.json" mot_luot $VDB tests/db "${bo[@]}" ) > "$D/db.log" 2>&1 & pids+=("$!"); names+=("tests/db lượt 1")
  for i in $(seq 1 "$n"); do
    local lane="${DB_LANE}m$i" port=$((DB_PORT + 20 + i))
    local cmd=(env PWTEST_SHARD_WEIGHTS="${E15_TRONG_SO:-}" PLAYWRIGHT_JSON_OUTPUT_NAME="$D/manh-$i.json" npx playwright test -c playwright.db.config.ts tests/e2e-db
      --shard="$i/$n" --reporter=list,./tests/e2e/gac-hydration.ts,json)
    if [ "$i" = 1 ] && [ -n "$mp" ]; then
      ( node "$mp" --xuat-xu --db "$lane:$port" -- "${cmd[@]}" ) > "$D/manh-$i.log" 2>&1 &
    else
      ( lan_rieng "$lane" "$port" "${cmd[@]}" ) > "$D/manh-$i.log" 2>&1 &
    fi
    pids+=("$!"); names+=("e2e-db mảnh $i/$n")
  done
  local logs=("$D/db.log"); for i in $(seq 1 "$n"); do logs+=("$D/manh-$i.log"); done
  for i in "${!pids[@]}"; do
    local c=0 may; wait "${pids[$i]}" || c=$?
    # Where each piece ran (G 20/12): may-phu names its machine on its last line; a piece run here names this host.
    # `|| true`: a log with no such line (tests/db, a shard run here) makes grep exit 1, and under `set -e` with
    # pipefail that assignment used to end the whole script in silence (round-6 trials, 21/12).
    may="$(grep -a '^may-phu-xuat-xu: ' "${logs[$i]}" | tail -n 1 | sed 's/^may-phu-xuat-xu: //' || true)"
    echo "e15-chia: ${names[$i]} thoát $c, chạy trên ${may:-$(hostname -s) (tại chỗ)}" >&2
    [ "$c" -eq 0 ] || code=1
  done
  local c2=0
  { echo "e15-chia: tải trước lượt 2 tests/db: $(uptime)"; } > "$D/db-cach-ly.log"
  ( DEM_RA="$D/db-2.json" mot_luot $VDB "${rieng[@]}" ) >> "$D/db-cach-ly.log" 2>&1 || c2=$?
  echo "e15-chia: tests/db lượt 2 (${rieng[*]}) thoát $c2, chạy trên $(hostname -s) (tại chỗ)" >&2
  [ "$c2" -eq 0 ] || code=1
  logs+=("$D/db-cach-ly.log")
  for f in "${logs[@]}"; do echo "── $f"; tail -n 12 "$f"; done
  node "_acceptance/$T/rang/gop-db.mjs" "$D/db-tep.json" "$D/db-1.json" "$D/db-2.json" || code=1
  local reports=(); for i in $(seq 1 "$n"); do reports+=("$D/manh-$i.json"); done
  node "_acceptance/$T/rang/gop-manh.mjs" "$D/danh-sach.json" "${reports[@]}" || code=1
  node "_acceptance/$T/rang/chi-mot-ky-vong.mjs" || code=1
  return "$code"
}
# E15db (owner, Lối ra 18d vòng 8: way 1): the tests/db step of E15 in the same two turns, and chi-mot-ky-vong. The
# whole tests/e2e-db step leaves the eval; CI's e2e-db job on the PR head runs it. Runs alone (chay_rieng).
e15_db() {
  local D=".acceptance-runs/$T/e15-db" code=0 c=0 f
  mkdir -p "$D" && find "$D" -mindepth 1 -delete
  npx vitest list -c vitest.db.config.ts tests/db --filesOnly --json="$D/db-tep.json" > /dev/null 2>&1 || {
    echo "e15-db: không liệt kê được tệp tests/db" >&2; return 1; }
  local rieng=(tests/db/cach-ly.db.test.ts tests/db/cach-ly-hai-luot.db.test.ts) bo=()
  for f in "${rieng[@]}"; do bo+=(--exclude "$f"); done
  ( DEM_RA="$D/db-1.json" mot_luot $VDB tests/db "${bo[@]}" ) > "$D/db.log" 2>&1 || c=$?
  echo "e15-db: tests/db lượt 1 thoát $c, chạy trên $(hostname -s)" >&2
  [ "$c" -eq 0 ] || code=1
  c=0
  { echo "e15-db: tải trước lượt 2 tests/db: $(uptime)"; } > "$D/db-cach-ly.log"
  ( DEM_RA="$D/db-2.json" mot_luot $VDB "${rieng[@]}" ) >> "$D/db-cach-ly.log" 2>&1 || c=$?
  echo "e15-db: tests/db lượt 2 (${rieng[*]}) thoát $c, chạy trên $(hostname -s)" >&2
  [ "$c" -eq 0 ] || code=1
  for f in "$D/db.log" "$D/db-cach-ly.log"; do echo "── $f"; tail -n 12 "$f"; done
  node "_acceptance/$T/rang/gop-db.mjs" "$D/db-tep.json" "$D/db-1.json" "$D/db-2.json" || code=1
  node "_acceptance/$T/rang/chi-mot-ky-vong.mjs" || code=1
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
      if [ "${E15_CHIA:-1}" -gt 1 ]; then e15_chia "$E15_CHIA"; else
      mot_luot $VDB tests/db && $PWDB tests/e2e-db && node "_acceptance/$T/rang/chi-mot-ky-vong.mjs"; fi ;;
  E15db) if [ -n "${GOC_18D:-}" ]; then export BASE="$GOC_18D"; fi
      echo "E15 gốc: $(git rev-parse "${BASE:-$(git merge-base HEAD origin/main)}")"
      e15_db ;;
  *) echo "usage: chay.sh E1..E13 | E15 | E15db (E14 runs through config:executors.script.e2e)" >&2; exit 2 ;;
esac
