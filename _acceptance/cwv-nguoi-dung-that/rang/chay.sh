#!/usr/bin/env bash
# Grading commands of cwv-nguoi-dung-that (row 20a), one case per eval id. Each vitest step fails on zero tests run
# (dem-ca.mjs). Each eval's red side runs in the same case: the measure on a broken copy must go red with the pinned
# message of evals.yaml `expected`, or the eval is red. E6 and E7 measure `make so-do` (tools/so-do) on the samples the
# write door records.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-i}" DB_PORT="${DB_PORT:-5591}"
T=cwv-nguoi-dung-that
dem() {
  mkdir -p ".acceptance-runs/$T"
  local out; out="$(mktemp ".acceptance-runs/$T/dem-ca-XXXXXX")"
  local code=0
  npx vitest run "$@" --reporter=verbose --reporter=json --outputFile.json="$out" || code=$?
  [ "$code" -eq 0 ] && { node "_acceptance/$T/rang/dem-ca.mjs" "$out" "$@" || code=$?; }
  rm -f "$out"
  return "$code"
}
V="dem --coverage.enabled=false"
VDB="dem -c vitest.db.config.ts"
PWDB="npx playwright test -c playwright.db.config.ts --project=1440"
SPEC="tests/e2e-db/$T.spec.ts"
DBT="tests/db/$T.db.test.ts"
# The red side of a measure: `$2…` run with CWV_PHA=$1 must exit non-zero AND print the pinned message.
do_() {
  local pha="$1" pinned="$2"; shift 2
  mkdir -p ".acceptance-runs/$T"
  local out; out="$(mktemp ".acceptance-runs/$T/do-$pha-XXXXXX")"
  if CWV_PHA="$pha" "$@" >"$out" 2>&1; then
    echo "DO $pha: bản phá thử vẫn xanh" >&2; tail -40 "$out" >&2; rm -f "$out"; return 1
  fi
  if ! grep -qF -- "$pinned" "$out"; then
    echo "DO $pha: đỏ nhưng không in '$pinned'" >&2; tail -60 "$out" >&2; rm -f "$out"; return 1
  fi
  echo "bản phá thử $pha → đỏ với '$pinned'"
  rm -f "$out"
}
# AC-4: the isolation suite, green with the row-20a case; then its red side, kept here (the runner's own break list is
# not this row's to change): on a scratch database whose speed-sample table stops forcing row level security, the same
# SQL suite must print «HỎNG so-do-toc-do-theo-san».
cach_ly() {
  local out; out="$(mktemp ".acceptance-runs/$T/cach-ly-XXXXXX")"
  local code=0
  CACH_LY_NHAN="${CACH_LY_NHAN:-cwv}" bash db/scripts/cach-ly.sh >"$out" 2>&1 || code=$?
  if [ "$code" -ne 0 ] || grep -qE '^HỎNG' "$out" || ! grep -qE '^ok so-do-toc-do-theo-san( |$)' "$out"; then
    echo "DO cach-ly: thoát $code, hoặc có dòng HỎNG, hoặc thiếu 'ok so-do-toc-do-theo-san'" >&2
    grep -E '^HỎNG' "$out" >&2; tail -20 "$out" >&2; rm -f "$out"; return 1
  fi
  grep -E '^(ok so-do-toc-do-theo-san|cach-ly: )' "$out"
  rm -f "$out"
  cach_ly_pha
}
cach_ly_pha() (
  # shellcheck source=db/scripts/psql.sh
  source db/scripts/psql.sh
  local db="cach_ly_cwv_pha_khong_ep" out
  pg_cmd postgres "drop database if exists $db with (force)" >/dev/null
  trap 'pg_cmd postgres "drop database if exists $db with (force)" >/dev/null 2>&1 || true' EXIT
  pg_cmd postgres "create database $db" >/dev/null
  bash db/scripts/migrate.sh "$db" >/dev/null
  pg_cmd "$db" "alter table web_vital_samples no force row level security" >/dev/null
  out=$(pg_psql -d "$db" -X -q -o /dev/null <db/tests/cach-ly.sql 2>&1 |
    sed -nE 's/^.*(NOTICE|ERROR):  ((ok|HỎNG) .*)$/\2/p')
  if ! grep -qF "HỎNG so-do-toc-do-theo-san" <<<"$out"; then
    echo "DO cach-ly-pha: bảng không ép mà ca 20a không in 'HỎNG so-do-toc-do-theo-san'" >&2
    printf '%s\n' "$out" | tail -10 >&2; return 1
  fi
  echo "bản phá thử khong-ep → đỏ với '$(grep -F "HỎNG so-do-toc-do-theo-san" <<<"$out" | head -1)'"
)
mkdir -p ".acceptance-runs/$T"
case "${1:-}" in
  E1) $PWDB "$SPEC" --grep "AC-1" \
      && do_ sai-san "sai san: dong mang san khac" $PWDB "$SPEC" --grep "AC-1 đóng thẻ" \
      && do_ moi-lan-an "gui hon mot lo" $PWDB "$SPEC" --grep "AC-1 ẩn, hiện, ẩn lại" ;;
  E2) $VDB "$DBT" -t "AC-2" ;;
  E3) $VDB "$DBT" -t "AC-3" ;;
  E4) cach_ly ;;
  E5) $PWDB "$SPEC" --grep "AC-5" \
      && do_ gui-lai "gui lai sau loi" $PWDB "$SPEC" --grep "AC-5 cửa trả 500" \
      && $V src/modules/metrics/ui/web-vitals-reporter.test.tsx -t "man doi khi gui hong" \
      && do_ toast-khi-hong "man doi khi gui hong" npx vitest run --coverage.enabled=false \
        src/modules/metrics/ui/web-vitals-reporter.test.tsx -t "man doi khi gui hong" ;;
  E6) $V tools/so-do/so-do.test.ts -t "AC-6 cwv" && $VDB "$DBT" -t "AC-6" ;;
  E7) $VDB "$DBT" -t "AC-7" ;;
  *) echo "usage: chay.sh E1..E7" >&2; exit 2 ;;
esac
