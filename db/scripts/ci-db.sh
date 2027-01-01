#!/usr/bin/env bash
# Everything CI runs on a database, in one command (row 1s, _acceptance/ci-co-postgres). The CI job only starts a
# Postgres of its own (postgres:16, password local-only) and calls `make ci-db`; a lane reproduces it with
# `make ci-db DB_PORT=<port of a fresh container>`.
#
#   bash db/scripts/ci-db.sh [step…]      steps, in this order (default: all but the parts of bai-db, six):
#     chuan-bi     wait for Postgres; migrate a scratch database so the login role quy_hang_login exists on the
#                  cluster; give it the password local-only (this cluster lives for one run); drop the scratch database
#     cach-ly      the isolation suite (db/scripts/cach-ly.sh), its session cases connected as quy_hang_login
#     bai-db       every database test file (vitest -c vitest.db.config.ts), JSON report
#     bai-db-1 … bai-db-4   one part of those files, report bai-db-<part>.json; only when named, never in the default.
#                  CI runs each part on a machine of its own (_acceptance/ci-e2e-db-muoi-lam-phan): with two parts a slow
#                  machine reached the 150 minutes. Sorted by name, dealt out in turn to 1, 2, 3 and 4, read from the
#                  folder on every run: a new file finds its part by itself.
#     co-phien     every signed-in browser test file (playwright -c playwright.db.config.ts), JSON report
#     khong-phien  the signed-out run of the register-driven suite (main configuration), JSON report, no slowed copy
#     dem          hand-over count between the two runs and passed tests per file (tests/e2e-db/dem-giao-nhan.ts)
#   BUOC="…"       same as the arguments, for `make ci-db BUOC="co-phien khong-phien dem"`.
#   CO_PHIEN_KHO, CO_PHIEN_NUA   one part of the signed-in step (row 1w, _acceptance/bo-thu-dang-nhap-duoi-tran): the
#                  projects of one screen size (360, 414, 1024 or 1440 — `<size>`, `co-phien-<size>`, `vai-<size>`) on
#                  one half of the test files (1/2 or 2/2: the files of tests/e2e-db, sorted, odd or even places). The
#                  report is then co-phien-<size>-<half>.json. At 1440, the longest size, CI takes quarters instead: 1/4 …
#                  4/4, dealt out in turn, reports co-phien-1440-1.json … -4.json. The halves of 1440 still work, and
#                  write the first two of those names: never both in one folder. Playwright's own sharding is not used: it splits the test
#                  list with the sign-in setup tests in it, and one half ran without them. A file filter keeps the setup
#                  tests a half needs. Both or neither; without them the step runs every project, as before.
#                  The files whose photos come from the stand-in for Zalo (runWithPictures) leave every test out in those
#                  runs, so the part PHAN_ANH runs them once more, alone and with the photos (voi-anh-gia.sh), at 1440, the
#                  one size their scenes are measured at. Its report is co-phien-1440-9.json, a number no part of 1440
#                  has: the count reads any co-phien-<size>-<number>.json. The part is a short one (18 minutes on
#                  2026-12-29). The whole step has one report, so there every file runs with the photos.
#   bash db/scripts/ci-db.sh --tep-anh   print those files, one per line, and stop.
#   bash db/scripts/ci-db.sh --lua-chon <size> <half>   print that part's selection, one argument per line, and stop.
#   bash db/scripts/ci-db.sh --tep-bai-db <1|2|3|4>   print the files of that part, one per line, and stop.
#   DB_PORT        Postgres port (default 5432, the CI service).
#   CI_DB_OUT      folder for the reports (default: a new temporary folder, printed).
#   CI_DB_CONTAINER  run psql inside this container (a lane without psql); CI_DB_DOI  seconds to wait (default 60).
#
# Every step prints one line `ci-db: <step> đạt|HỎNG (mã <n>, <s> giây)`. A red step does not stop the next ones,
# except chuan-bi: without the login role every later step would be red for no reason of its own. The last line is
# `ci-db: <k>/<m> bước đạt` (exit 0) or `ci-db: <k>/<m> bước đạt — HỎNG: <steps>` (exit 1).
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root" || exit 2

KHO_CO=(360 414 1024 1440)

# The selection of one part of the signed-in step: its half (at 1440 also: its quarter) of the test files, then its three
# projects. The one
# source of a part's selection; the grading of row 1w reads it through --lua-chon.
lua_chon() {
  local kho="$1" nua="$2" i=0 f
  case " ${KHO_CO[*]} " in *" $kho "*) ;; *)
    echo "ci-db: khổ lạ: $kho (có: ${KHO_CO[*]})" >&2
    return 2
    ;;
  esac
  case "$kho:$nua" in *:1/2 | *:2/2 | 1440:[1-4]/4) ;; *)
    echo "ci-db: nửa lạ: $nua (có: 1/2 2/2, riêng khổ 1440 thêm 1/4 2/4 3/4 4/4)" >&2
    return 2
    ;;
  esac
  while IFS= read -r f; do
    [ $((i % ${nua##*/} + 1)) = "${nua%%/*}" ] && echo "$f"
    i=$((i + 1))
  done < <(ls tests/e2e-db/*.spec.ts | LC_ALL=C sort)
  echo "--project=$kho"
  echo "--project=co-phien-$kho"
  echo "--project=vai-$kho"
}

if [ "${1:-}" = "--lua-chon" ]; then
  [ "$#" -eq 3 ] || {
    echo "cách dùng: bash db/scripts/ci-db.sh --lua-chon <khổ> <nửa>" >&2
    exit 2
  }
  lua_chon "$2" "$3"
  exit $?
fi

# The files of one of the four parts of the database tests, sub-folders too, as vitest.db.config.ts includes them.
nua_bai_db() {
  local nua="$1" i=0 f
  while IFS= read -r f; do
    [ $((i % 4 + 1)) = "$nua" ] && echo "$f"
    i=$((i + 1))
  done < <(find tests/db -name '*.db.test.ts' -type f | LC_ALL=C sort)
  return 0
}

if [ "${1:-}" = "--tep-bai-db" ]; then
  case "$#:${2:-}" in 2:[1-4]) ;; *)
    echo "cách dùng: bash db/scripts/ci-db.sh --tep-bai-db <1|2|3|4>" >&2
    exit 2
    ;;
  esac
  nua_bai_db "$2"
  exit 0
fi

# The test files that need the photos of the stand-in: found by the call, so a new one joins by itself.
PHAN_ANH="360 2/2"
tep_anh() {
  grep -lE '^runWithPictures\(' tests/e2e-db/*.spec.ts 2>/dev/null | LC_ALL=C sort
  return 0
}

if [ "${1:-}" = "--tep-anh" ]; then
  tep_anh
  exit 0
fi

KHO="${CO_PHIEN_KHO:-}"
NUA="${CO_PHIEN_NUA:-}"
LUA_CHON=()
if [ -n "$KHO$NUA" ]; then
  if [ -z "$KHO" ] || [ -z "$NUA" ]; then
    echo "ci-db: CO_PHIEN_KHO và CO_PHIEN_NUA đi cùng nhau" >&2
    exit 2
  fi
  chon_phan="$(lua_chon "$KHO" "$NUA")" || exit 2
  while IFS= read -r a; do LUA_CHON+=("$a"); done <<<"$chon_phan"
fi

ALL=(chuan-bi cach-ly bai-db co-phien khong-phien dem)
# Every step that can be named, in the order they run.
CO=(chuan-bi cach-ly bai-db bai-db-1 bai-db-2 bai-db-3 bai-db-4 co-phien khong-phien dem)
chon=()
if [ "$#" -gt 0 ]; then
  chon=("$@")
elif [ -n "${BUOC:-}" ]; then
  read -r -a chon <<<"$BUOC"
else
  chon=("${ALL[@]}")
fi
for b in "${chon[@]}"; do
  case " ${CO[*]} " in *" $b "*) ;; *)
    echo "ci-db: bước lạ: $b (có: ${CO[*]})" >&2
    exit 2
    ;;
  esac
done
# Keep the fixed order whatever order the steps were given in.
buoc=()
for b in "${CO[@]}"; do
  case " ${chon[*]} " in *" $b "*) buoc+=("$b") ;; esac
done

export DB_PORT="${DB_PORT:-5432}"
export PGPASSWORD=local-only
# psql over TCP with a password, as the CI runner has it. A machine without psql names the Postgres container in
# CI_DB_CONTAINER: psql then runs inside it, still over TCP with the password, so the login role is checked the same way.
if [ -n "${CI_DB_CONTAINER:-}" ]; then
  PSQL_CMD="docker exec -i -e PGPASSWORD=local-only $CI_DB_CONTAINER psql -h 127.0.0.1 -p 5432"
else
  PSQL_CMD="psql -h 127.0.0.1 -p $DB_PORT"
  # The count alone (`dem`, the total job of row 1w) reads reports only: it needs no psql.
  if [ "${buoc[*]}" != "dem" ] && ! command -v psql >/dev/null 2>&1; then
    echo "ci-db: không có psql trên máy — cài psql, hoặc đặt CI_DB_CONTAINER=<container Postgres>" >&2
    exit 2
  fi
fi
export PSQL="$PSQL_CMD -U postgres"
export PSQL_LOGIN="$PSQL_CMD -U quy_hang_login"
# The tests pass DB_LANE on to db/scripts; with PSQL set no container is looked up.
export DB_LANE="${DB_LANE:-ci}"
OUT="${CI_DB_OUT:-$(mktemp -d "${TMPDIR:-/tmp}/ci-db.XXXXXX")}"
mkdir -p "$OUT"
echo "ci-db: Postgres 127.0.0.1:$DB_PORT · vai nối quy_hang_login · báo cáo ở $OUT"

chuan_bi() {
  local i
  local doi="${CI_DB_DOI:-60}"
  for i in $(seq 1 "$doi"); do
    $PSQL -d postgres -X -q -A -t -c "select 1" >/dev/null 2>&1 && break
    [ "$i" -eq "$doi" ] && {
      echo "Postgres không nhận kết nối sau $doi giây ở cổng $DB_PORT"
      return 1
    }
    sleep 1
  done
  $PSQL -d postgres -X -q -v ON_ERROR_STOP=1 -c "drop database if exists ci_db_vai with (force)" -c "create database ci_db_vai" || return 1
  bash db/scripts/migrate.sh ci_db_vai || return 1
  $PSQL -d postgres -X -q -v ON_ERROR_STOP=1 -c "alter role quy_hang_login password 'local-only'" || return 1
  $PSQL -d postgres -X -q -v ON_ERROR_STOP=1 -c "drop database ci_db_vai with (force)" || return 1
  $PSQL_LOGIN -d postgres -X -q -A -t -c "select 'vai nối: ' || current_user" || return 1
}

# A reporter given on the command line replaces the configuration's reporters, so the hydration guard is named here too
# (row 1u): without it a hydration warning in these two runs would leave the step green.
GAC_HYDRATION=./tests/e2e/gac-hydration.ts
if [ -n "${GAC_HYDRATION_PHA:-}" ]; then
  KHONG_PHIEN_TEP=(tests/e2e/gac-hydration-pha.spec.ts)
else
  KHONG_PHIEN_TEP=(tests/e2e/screens/screens.spec.ts)
fi

# One part of the database tests. A part without files stops here: vitest without a file name would run every file.
chay_nua_bai_db() {
  local nua="$1" f
  local tep=()
  while IFS= read -r f; do tep+=("$f"); done < <(nua_bai_db "$nua")
  if [ "${#tep[@]}" -eq 0 ]; then
    echo "ci-db: phần $nua không có tệp bài nào trong tests/db" >&2
    return 1
  fi
  npx vitest run -c vitest.db.config.ts "${tep[@]}" --reporter=default --reporter=json \
    --outputFile.json="$OUT/bai-db-$nua.json"
}

# The signed-in step of one part: its own files, then, in PHAN_ANH, the photo files. Either one red makes the step red.
chay_phan_anh() { # <exit code of the part's own run>
  local ma="$1" f
  local tep=()
  while IFS= read -r f; do tep+=("$f"); done < <(tep_anh)
  if [ "$KHO $NUA" != "$PHAN_ANH" ] || [ "${#tep[@]}" -eq 0 ]; then return "$ma"; fi
  echo "ci-db: co-phien, ${#tep[@]} tệp có ảnh từ Zalo giả"
  PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/co-phien-1440-9.json" bash db/scripts/voi-anh-gia.sh \
    npx playwright test -c playwright.db.config.ts --project=1440 "${tep[@]}" --reporter="list,json,$GAC_HYDRATION" || ma=1
  return "$ma"
}

chay() {
  local voi_anh=()
  case "$1" in
    chuan-bi) chuan_bi ;;
    cach-ly) bash db/scripts/cach-ly.sh ;;
    bai-db)
      npx vitest run -c vitest.db.config.ts --reporter=default --reporter=json \
        --outputFile.json="$OUT/bai-db.json"
      ;;
    bai-db-[1-4]) chay_nua_bai_db "${1##*-}" ;;
    co-phien)
      if [ -n "$KHO" ]; then
        PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/co-phien-$KHO-${NUA%%/*}.json" npx playwright test -c playwright.db.config.ts "${LUA_CHON[@]}" --reporter="list,json,$GAC_HYDRATION"
        chay_phan_anh "$?"
      else
        [ -z "$(tep_anh)" ] || voi_anh=(bash db/scripts/voi-anh-gia.sh)
        PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/co-phien.json" ${voi_anh[@]+"${voi_anh[@]}"} npx playwright test -c playwright.db.config.ts \
          --reporter="list,json,$GAC_HYDRATION"
      fi
      ;;
    khong-phien)
      # Without the slowed copy (describe «cham», CPU slowed four times): the e2e job already runs it, and the count
      # receives a slowed test by the normal test of the same size anyway. GAC_HYDRATION_PHA=1 runs the guard's break
      # test instead, through this same command line (row 1u): the step must then be red with «gac-hydration: 1 canh bao».
      PLAYWRIGHT_JSON_OUTPUT_NAME="$OUT/khong-phien.json" npx playwright test "${KHONG_PHIEN_TEP[@]}" \
        --grep-invert "(^| )cham( |$)" --reporter="list,json,$GAC_HYDRATION"
      ;;
    dem) node tests/e2e-db/dem-giao-nhan.ts "$OUT" ;;
  esac
}

dat=0
hong=()
for b in "${buoc[@]}"; do
  echo "ci-db: ── $b"
  t0=$(date +%s)
  chay "$b"
  ma=$?
  s=$(($(date +%s) - t0))
  if [ "$ma" -eq 0 ]; then
    echo "ci-db: $b đạt (mã 0, $s giây)"
    dat=$((dat + 1))
  else
    echo "ci-db: $b HỎNG (mã $ma, $s giây)"
    hong+=("$b")
    [ "$b" = "chuan-bi" ] && break
  fi
done

if [ "${#hong[@]}" -eq 0 ]; then
  echo "ci-db: $dat/${#buoc[@]} bước đạt"
  exit 0
fi
echo "ci-db: $dat/${#buoc[@]} bước đạt — HỎNG: ${hong[*]}"
exit 1
