#!/usr/bin/env bash
# The database suite split on this machine the way CI splits it (row 1z, _acceptance/ci-db-chia-phan-tren-may). Each
# part is one call of db/scripts/ci-db.sh with the variables of that part, as the e2e-db-phan matrix of
# .github/workflows/ci.yml calls `make ci-db`; this command selects no test itself.
#
#   bash db/scripts/ci-db-chia-phan.sh          run: chuan-bi once on Postgres 1, the nine browser parts at most
#                                               CHIA_PHAN_CUNG_LUC at once on it, cach-ly-bai-db on a second Postgres
#                                               this command starts and removes, then dem over every report
#   bash db/scripts/ci-db-chia-phan.sh --in     print the ten parts, one per line: part, steps, size, half (tabs)
#   CHIA_PHAN_CUNG_LUC   browser parts at once, 1 to 3 (default 3)
#   CI_DB_OUT            folder for every part's report and nhat-ky/<part>.log (default: a new temporary folder)
#   DB_PORT, DB_LANE, CI_DB_CONTAINER   as for ci-db.sh: Postgres 1 is the caller's
#
# The first line, also in <CI_DB_OUT>/nhat-ky/dau.txt, names the commit, whether the tree has changes, the parts at
# once and the report folder: a run on a changed tree does not stand for that commit.
#
# Bash 3.2 (macOS /bin/bash): no `wait -n`, no associative arrays, no mapfile.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$root" || exit 2

# The ten parts of the CI matrix, with the steps each runs here. The nine browser parts drop CI's chuan-bi: Postgres 1
# runs it once for all of them (two parts running it at once would recreate each other's role). cach-ly-bai-db keeps
# it, on its own Postgres. tests/ci-db-chia-phan.test.ts compares this list with ci.yml.
ke_hoach() {
  printf '%s\t%s\t%s\t%s\n' cach-ly-bai-db "chuan-bi cach-ly bai-db" "" ""
  printf '%s\t%s\t%s\t%s\n' khong-phien khong-phien "" ""
  local kho
  for kho in 360 414 1024 1440; do
    printf '%s\t%s\t%s\t%s\n' "co-phien-$kho-1" co-phien "$kho" 1/2
    printf '%s\t%s\t%s\t%s\n' "co-phien-$kho-2" co-phien "$kho" 2/2
  done
}

case "${1:-}" in
  --in)
    ke_hoach
    exit 0
    ;;
  "") ;;
  *)
    echo "cách dùng: bash db/scripts/ci-db-chia-phan.sh [--in]" >&2
    exit 2
    ;;
esac

cung_luc="${CHIA_PHAN_CUNG_LUC:-3}"
case "$cung_luc" in
  1 | 2 | 3) ;;
  *)
    echo "ci-db-chia-phan: CHIA_PHAN_CUNG_LUC là 1, 2 hoặc 3 (đang là «$cung_luc»)" >&2
    exit 2
    ;;
esac
NHIP="${CHIA_PHAN_NHIP:-1}"
OUT="${CI_DB_OUT:-$(mktemp -d "${TMPDIR:-/tmp}/ci-db-chia-phan.XXXXXX")}"
mkdir -p "$OUT/nhat-ky" || exit 2

sha="$(git rev-parse HEAD 2>/dev/null || echo khong-ro)"
if trang="$(git status --porcelain 2>/dev/null)" && [ -z "$trang" ]; then
  cay=sach cay_chu="cây sạch"
else
  cay=ban cay_chu="cây bẩn"
fi
echo "ci-db-chia-phan: commit $sha · $cay_chu · cùng lúc $cung_luc · báo cáo ở $OUT"
{
  printf 'commit %s\n' "$sha"
  printf 'cay %s\n' "$cay"
  printf 'cung_luc %s\n' "$cung_luc"
  printf 'out %s\n' "$OUT"
  printf 'bat_dau %s\n' "$(date +%s)"
} >"$OUT/nhat-ky/dau.txt"

# One call of ci-db.sh, its output in <log>. Each part gets an environment of its own: the run variables a caller's shell
# may carry (another e2e run's number, its ports, a JSON report path) would put two parts on one server or one report.
chay() { # <log> <steps> <size> <half> [NAME=value…]
  local log="$1" b="$2" kho="$3" nua="$4"
  shift 4
  env -u E2E_DB_RUN -u E2E_DB_PORT -u E2E_PORT -u PLAYWRIGHT_JSON_OUTPUT_NAME \
    BUOC="$b" CO_PHIEN_KHO="$kho" CO_PHIEN_NUA="$nua" CI_DB_OUT="$OUT" "$@" \
    bash db/scripts/ci-db.sh >"$log" 2>&1
}

dat=0
hong=""
ghi() { # <step> <exit code> <seconds>
  if [ "$2" -eq 0 ]; then
    echo "ci-db-chia-phan: $1 đạt (mã 0, $3 giây)"
    dat=$((dat + 1))
  else
    echo "ci-db-chia-phan: $1 HỎNG (mã $2, $3 giây)"
    hong="${hong:+$hong }$1"
  fi
}

# The browser parts: every part of the plan but cach-ly-bai-db. Fields are tab separated; only trailing ones are empty.
B_TEN=() B_BUOC=() B_KHO=() B_NUA=()
while IFS=$'\t' read -r ten b kho nua; do
  [ "$ten" = cach-ly-bai-db ] && continue
  B_TEN+=("$ten") B_BUOC+=("$b") B_KHO+=("$kho") B_NUA+=("$nua")
done < <(ke_hoach)
P_PID=() P_BAT=() P_XONG=()

bat_phan() { # <index>
  P_BAT[$1]=$(date +%s)
  chay "$OUT/nhat-ky/${B_TEN[$1]}.log" "${B_BUOC[$1]}" "${B_KHO[$1]}" "${B_NUA[$1]}" &
  P_PID[$1]=$!
}

# At most $cung_luc browser parts alive; a finished one is seen within one beat (CHIA_PHAN_NHIP seconds, default 1).
# Bash 3.2 has no `wait -n`: a part is finished when `kill -0` no longer finds it, and `wait <pid>` gives its code.
chay_be() {
  local n=${#B_TEN[@]} ke=0 song=0 i ma
  while [ "$ke" -lt "$n" ] || [ "$song" -gt 0 ]; do
    while [ "$song" -lt "$cung_luc" ] && [ "$ke" -lt "$n" ]; do
      bat_phan "$ke"
      ke=$((ke + 1))
      song=$((song + 1))
    done
    sleep "$NHIP"
    i=0
    while [ "$i" -lt "$ke" ]; do
      if [ -z "${P_XONG[$i]:-}" ] && ! kill -0 "${P_PID[$i]}" 2>/dev/null; then
        wait "${P_PID[$i]}"
        ma=$?
        P_XONG[$i]=1
        song=$((song - 1))
        ghi "${B_TEN[$i]}" "$ma" "$(($(date +%s) - P_BAT[$i]))"
      fi
      i=$((i + 1))
    done
  done
}

# chuan-bi once on Postgres 1, before any part: two parts recreating the login role at once would break each other.
t=$(date +%s)
chay "$OUT/nhat-ky/chuan-bi.log" chuan-bi "" ""
ma=$?
ghi chuan-bi "$ma" "$(($(date +%s) - t))"
[ "$ma" -eq 0 ] || exit 1
chay_be
