#!/usr/bin/env bash
# Run again, on this lane, only the tests that were red in one run of the split e2e-db job (row 1w,
# _acceptance/bo-thu-dang-nhap-duoi-tran, AC-9).
#
#   bash db/scripts/bai-do.sh <run id|folder> [--in]      (make bai-do RUN=<run id|folder> [IN=1])
#
# A run id: the JSON reports the parts uploaded (artifacts e2e-db-*) are downloaded with gh, read only
# (tools/rerun_red/fetch_run.mjs). A folder: its reports are read as they are. Each report gives its red tests
# (tools/rerun_red/red_list.mjs), and the report's name says which command runs them again:
#   co-phien*.json   npx playwright test -c playwright.db.config.ts --project=<project> tests/e2e-db/<file>:<line>
#   khong-phien.json npx playwright test --project=<project> tests/e2e/<file>:<line>          (the main configuration)
#   bai-db.json, bai-db-1.json … bai-db-4.json   npx vitest run -c vitest.db.config.ts <file> -t <name>
# A co-phien test whose file takes its photos from the stand-in for Zalo runs behind `bash db/scripts/voi-anh-gia.sh`: without the
# photos it is skipped, and a skipped test would count as green here.
# A test declared in a shared module (tools/e2e_templates) has no <file>:<line> that selects it: it is named by the test
# file that runs it and its title, `<test file> --grep '<title path>'`.
#
# --in prints the commands, one per line, and runs nothing. Without it the lane's Postgres is prepared the way
# `make ci-db` prepares it (step chuan-bi: DB_PORT, CI_DB_CONTAINER) and each command runs in turn.
# Lines: `bai-do: khong co bai do` (exit 0, nothing run) · `bai-do: luot khong co bao cao tai duoc` (exit 2) ·
# `bai-do: <k>/<m> lenh dat` (exit 0 when every command is green, else 1).
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root" || exit 2

nguon="${1:-}"
chi_in=""
[ "${2:-}" = "--in" ] && chi_in=1
if [ -z "$nguon" ] || { [ "$#" -gt 1 ] && [ -z "$chi_in" ]; } || [ "$#" -gt 2 ]; then
  echo "cách dùng: bash db/scripts/bai-do.sh <số lượt|thư mục> [--in]" >&2
  exit 2
fi

if [ -d "$nguon" ]; then
  thu_muc="$nguon"
elif printf '%s' "$nguon" | grep -Eq '^[0-9]+$'; then
  thu_muc="$(mktemp -d "${TMPDIR:-/tmp}/bai-do.XXXXXX")"
  trap 'rm -rf "$thu_muc"' EXIT
  if ! node tools/rerun_red/fetch_run.mjs "$nguon" 'e2e-db-*' "$thu_muc" >&2; then
    echo "bai-do: luot khong co bao cao tai duoc"
    exit 2
  fi
else
  echo "bai-do: không có thư mục và không phải số lượt: $nguon" >&2
  exit 2
fi

# One argument as the shell reads it back: bare when it is plain, else in single quotes.
q() {
  if printf '%s' "$1" | grep -Eq '^[A-Za-z0-9_./:=@+,-]+$'; then
    printf '%s' "$1"
  else
    printf "'%s'" "$(printf '%s' "$1" | sed "s/'/'\\\\''/g")"
  fi
}
# A title as a regular expression that matches only itself (Playwright --grep, Vitest -t).
re_of() { printf '%s' "$1" | sed 's/[][\.*^$?+(){}|/]/\\&/g'; }

lenh=()
co_bao_cao=0
nua_co="" # the parts of the database tests that left a report
while IFS= read -r bao_cao; do
  ten="$(basename "$bao_cao")"
  case "$ten" in
    co-phien*.json) loai=co-phien ;;
    khong-phien.json) loai=khong-phien ;;
    bai-db.json | bai-db-[1-4].json) loai=bai-db ;;
    *) continue ;;
  esac
  do_list="$(node tools/rerun_red/red_list.mjs "$bao_cao" 2>/dev/null)" || continue
  co_bao_cao=1
  case "$ten" in bai-db-[1-4].json) nua_co="$nua_co ${ten//[!1-4]/}" ;; esac
  while IFS=$'\037' read -r kind project tep_dong title top; do
    [ -n "$kind" ] || continue
    tep="${tep_dong%:*}"
    case "$loai" in
      co-phien | khong-phien)
        if [ "$loai" = co-phien ]; then
          dau="npx playwright test -c playwright.db.config.ts --project=$(q "$project")"
          goc=tests/e2e-db
          grep -qE '^runWithPictures\(' "$goc/$top" 2>/dev/null && dau="bash db/scripts/voi-anh-gia.sh $dau"
        else
          dau="npx playwright test --project=$(q "$project")"
          goc=tests/e2e
        fi
        if [ "$tep" = "$top" ]; then
          lenh+=("$dau $(q "$goc/$tep_dong")")
        else
          # Playwright matches --grep against the title path joined by spaces, tags after it.
          tieu_de="$(re_of "$(printf '%s' "$title" | sed 's/ › / /g')")"
          lenh+=("$dau $(q "$goc/$top") --grep $(q "(^| )$tieu_de( @[^ ]+)*\$")")
        fi
        ;;
      bai-db)
        lenh+=("npx vitest run -c vitest.db.config.ts $(q "$tep") -t $(q "^$(re_of "$title")\$")")
        ;;
    esac
  done <<<"$(printf '%s' "$do_list" | tr '\t' '\037')"
done < <(find "$thu_muc" -name '*.json' -type f | LC_ALL=C sort)

if [ "$co_bao_cao" -eq 0 ]; then
  echo "bai-do: luot khong co bao cao tai duoc"
  exit 2
fi
# Some parts without the others: a part that ran out of time or died before its report. Its red tests are not known here.
thieu_nua=""
if [ "$nua_co" != "" ]; then
  for n in 1 2 3 4; do
    case "$nua_co" in *"$n"*) ;; *) thieu_nua="${thieu_nua:+$thieu_nua, }bai-db-$n.json" ;; esac
  done
fi
if [ "$thieu_nua" != "" ]; then
  echo "bai-do: thieu bao cao $thieu_nua" >&2
  [ "${#lenh[@]}" -gt 0 ] || exit 2
fi
if [ "${#lenh[@]}" -eq 0 ]; then
  echo "bai-do: khong co bai do"
  exit 0
fi
if [ -n "$chi_in" ]; then
  printf '%s\n' "${lenh[@]}"
  exit 0
fi

# The lane's Postgres, as `make ci-db` prepares it, and the same connection settings for the tests (db/scripts/ci-db.sh).
bash db/scripts/ci-db.sh chuan-bi || exit 1
export DB_PORT="${DB_PORT:-5432}" PGPASSWORD=local-only DB_LANE="${DB_LANE:-ci}"
if [ -n "${CI_DB_CONTAINER:-}" ]; then
  psql_cmd="docker exec -i -e PGPASSWORD=local-only $CI_DB_CONTAINER psql -h 127.0.0.1 -p 5432"
else
  psql_cmd="psql -h 127.0.0.1 -p $DB_PORT"
fi
export PSQL="$psql_cmd -U postgres" PSQL_LOGIN="$psql_cmd -U quy_hang_login"

dat=0
for l in "${lenh[@]}"; do
  echo "bai-do: ── $l"
  if eval "$l"; then
    dat=$((dat + 1))
  fi
done
echo "bai-do: $dat/${#lenh[@]} lenh dat"
# The red tests of a part without a report were never run again: the last line says so, and the run is not a pass.
if [ "$thieu_nua" != "" ]; then
  echo "bai-do: chua du: thieu bao cao $thieu_nua"
fi
[ "$dat" -eq "${#lenh[@]}" ] || exit 1
[ "$thieu_nua" = "" ] || exit 2
