#!/usr/bin/env bash
# The database suite split on this machine the way CI splits it (row 1z, _acceptance/ci-db-chia-phan-tren-may). Each
# part is one call of db/scripts/ci-db.sh with the variables of that part, as the e2e-db-phan matrix of
# .github/workflows/ci.yml calls `make ci-db`; this command selects no test itself.
#
#   bash db/scripts/ci-db-chia-phan.sh          run: chuan-bi once on Postgres 1, the nine browser parts at most
#                                               CHIA_PHAN_CUNG_LUC at once on it, cach-ly-bai-db on a second Postgres
#                                               this command starts and removes, then dem over every report
#   bash db/scripts/ci-db-chia-phan.sh --in     print the ten parts, one per line: part, steps, size, half (tabs)
#   CHIA_PHAN_CUNG_LUC   browser parts at once, 1 to 3 (default 2)
#   CHIA_PHAN_PG2_CHO    seconds to wait for the second Postgres to accept connections (default 60)
#   CI_DB_OUT            folder for every part's report and nhat-ky/<part>.log (default: a new temporary folder)
#   DB_PORT, DB_LANE, CI_DB_CONTAINER   as for ci-db.sh: Postgres 1 is the caller's
#
# Every step prints one line `ci-db-chia-phan: <step> đạt|HỎNG (mã <n>, <s> giây)`, a red one its log's last 40 lines.
# Twelve steps as `make ci-db` counts them: chuan-bi, the ten parts, dem. The last line is
# `ci-db-chia-phan: <k>/12 bước đạt (<s> giây)` (exit 0) or `… — HỎNG: <steps>` (exit 1); a red chuan-bi stops the run.
#
# TERM or INT stops every process the parts started and removes the second Postgres; exit 143 or 130.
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

cung_luc="${CHIA_PHAN_CUNG_LUC:-2}"
case "$cung_luc" in
  1 | 2 | 3) ;;
  *)
    echo "ci-db-chia-phan: CHIA_PHAN_CUNG_LUC là 1, 2 hoặc 3 (đang là «$cung_luc»)" >&2
    exit 2
    ;;
esac
PG2_CHO="${CHIA_PHAN_PG2_CHO:-60}"
case "$PG2_CHO" in
  "" | *[!0-9]* | 0*)
    echo "ci-db-chia-phan: CHIA_PHAN_PG2_CHO là số giây, từ 1 (đang là «$PG2_CHO»)" >&2
    exit 2
    ;;
esac
NHIP="${CHIA_PHAN_NHIP:-1}"
OUT="${CI_DB_OUT:-$(mktemp -d "${TMPDIR:-/tmp}/ci-db-chia-phan.XXXXXX")}"
# dem counts every report in the folder: an earlier run's reports would be counted with this one's.
if [ -f "$OUT/nhat-ky/dau.txt" ] || ls "$OUT"/*.json >/dev/null 2>&1; then
  echo "ci-db-chia-phan: CI_DB_OUT $OUT đã có báo cáo của một lượt — chọn thư mục trống" >&2
  exit 2
fi
mkdir -p "$OUT/nhat-ky" || exit 2
T0=$(date +%s)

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

# One call of ci-db.sh; the caller sends its output to the part's log. Each part gets an environment of its own: the run variables a caller's shell
# may carry (another e2e run's number, its ports, a JSON report path) would put two parts on one server or one report.
chay() { # <steps> <size> <half> [NAME=value…]
  local b="$1" kho="$2" nua="$3"
  shift 3
  env -u E2E_DB_RUN -u E2E_DB_PORT -u E2E_PORT -u PLAYWRIGHT_JSON_OUTPUT_NAME \
    BUOC="$b" CO_PHIEN_KHO="$kho" CO_PHIEN_NUA="$nua" CI_DB_OUT="$OUT" "$@" \
    bash db/scripts/ci-db.sh
}

dat=0
hong=""
ghi() { # <step> <exit code> <seconds> [why]
  if [ "$2" -eq 0 ]; then
    echo "ci-db-chia-phan: $1 đạt (mã 0, $3 giây)"
    dat=$((dat + 1))
  else
    echo "ci-db-chia-phan: $1 HỎNG (mã $2, $3 giây)${4:+ — $4}"
    tail -n 40 "$OUT/nhat-ky/$1.log" 2>/dev/null | sed 's/^/    /'
    hong="${hong:+$hong }$1"
  fi
}

ket() {
  local s=$(($(date +%s) - T0))
  printf 'ket_thuc %s\n' "$(date +%s)" >>"$OUT/nhat-ky/dau.txt"
  if [ -z "$hong" ]; then
    echo "ci-db-chia-phan: $dat/$TONG bước đạt ($s giây)"
    exit 0
  fi
  echo "ci-db-chia-phan: $dat/$TONG bước đạt ($s giây) — HỎNG: $hong"
  exit 1
}

# The second Postgres: cach-ly-bai-db runs there, beside the pool, with a chuan-bi of its own. The command starts the
# container and removes it on every exit; one of the same name left by an earlier run is removed first.
PG2="onehub-inventory-db-${DB_LANE:-local}-bai"
PG2_PID="" PG2_BAT=0
PG2_LY_DO="$OUT/nhat-ky/cach-ly-bai-db.ly-do"
pg2_go() { docker rm -f "$PG2" >/dev/null 2>&1; }

chuoi_pg2() {
  local loi cong i=0
  rm -f "$PG2_LY_DO"
  docker rm -f "$PG2" >/dev/null 2>&1
  if ! loi="$(docker run -d --name "$PG2" -e POSTGRES_PASSWORD=local-only -p 127.0.0.1::5432 postgres:16 2>&1)"; then
    echo "Postgres 2 không dựng được: $(printf '%s\n' "$loi" | tail -n 1)" | tee "$PG2_LY_DO"
    return 3
  fi
  cong="$(docker port "$PG2" 5432 2>/dev/null | head -n 1)"
  cong="${cong##*:}"
  case "$cong" in "" | *[!0-9]*)
    # Without its port the chain would fall back to 5432 and run on Postgres 1.
    echo "Postgres 2 không có cổng (docker port: «$cong»)" | tee "$PG2_LY_DO"
    return 3
    ;;
  esac
  # Over TCP inside the container: the image's first-start server listens on the socket only, then restarts.
  until docker exec "$PG2" pg_isready -h 127.0.0.1 -U postgres -q >/dev/null 2>&1; do
    i=$((i + 1))
    if [ "$i" -ge "$PG2_CHO" ]; then
      echo "Postgres 2 không sẵn sàng sau $PG2_CHO giây" | tee "$PG2_LY_DO"
      return 3
    fi
    sleep 1
  done
  # The chain always names the second Postgres's container, which this command started: psql, pg_dump and pg_restore
  # then run inside it, at the server's own version. Without the name the backup tests look the container up by
  # published port, which does not find a random host port, and fall back to the machine's pg_dump (2026-12-14: pg_dump
  # 19 against server 16 on Mac Studio).
  chay "chuan-bi cach-ly bai-db" "" "" DB_PORT="$cong" CI_DB_CONTAINER="$PG2"
}

# The browser parts: every part of the plan but cach-ly-bai-db. Fields are tab separated; only trailing ones are empty.
B_TEN=() B_BUOC=() B_KHO=() B_NUA=()
while IFS=$'\t' read -r ten b kho nua; do
  [ "$ten" = cach-ly-bai-db ] && continue
  B_TEN+=("$ten") B_BUOC+=("$b") B_KHO+=("$kho") B_NUA+=("$nua")
done < <(ke_hoach)
P_PID=() P_BAT=() P_XONG=()
TONG=$((${#B_TEN[@]} + 3)) # chuan-bi, the browser parts, cach-ly-bai-db, dem

bat_phan() { # <index>
  P_BAT[$1]=$(date +%s)
  chay "${B_BUOC[$1]}" "${B_KHO[$1]}" "${B_NUA[$1]}" >"$OUT/nhat-ky/${B_TEN[$1]}.log" 2>&1 &
  P_PID[$1]=$!
}

# At most $cung_luc browser parts alive; a finished one is seen within one beat (CHIA_PHAN_NHIP seconds, default 1).
# Bash 3.2 has no `wait -n`: a part is finished when `kill -0` no longer finds it, and `wait <pid>` gives its code.
chay_be() {
  local n=${#B_TEN[@]} ke=0 song=0 i ma
  while [ "$ke" -lt "$n" ] || [ "$song" -gt 0 ] || [ -n "$PG2_PID" ]; do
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
    if [ -n "$PG2_PID" ] && ! kill -0 "$PG2_PID" 2>/dev/null; then
      wait "$PG2_PID"
      ma=$?
      PG2_PID=""
      ghi cach-ly-bai-db "$ma" "$(($(date +%s) - PG2_BAT))" "$(cat "$PG2_LY_DO" 2>/dev/null)"
    fi
  done
}

# Stop: every process the parts started, not only their parents — a Playwright or vitest worker does not exit when its
# parent gets TERM. The tree comes from one `ps` snapshot of pid and parent pid; TERM, then KILL after 10 seconds for what
# is left; the second Postgres goes with the EXIT trap. Only processes this command started are touched: a part already
# finished is not a root, its pid may belong to someone else by now.
FG_PID=""
cay() { # <pid…> → those processes and every process below them
  local tat=" $* " bang pid ppid doi=1
  bang="$(ps -A -o pid=,ppid=)"
  while [ "$doi" = 1 ]; do
    doi=0
    while read -r pid ppid; do
      case "$tat" in *" $ppid "*) case "$tat" in *" $pid "*) ;; *) tat="$tat$pid " doi=1 ;; esac ;; esac
    done <<<"$bang"
  done
  echo $tat
}
con_song() { # <pid…>: true while one of them runs (a zombie does not)
  local p
  for p in "$@"; do
    case "$(ps -o stat= -p "$p" 2>/dev/null)" in "" | Z*) ;; *) return 0 ;; esac
  done
  return 1
}
dung() { # <signal number>
  trap - TERM INT
  local goc="$PG2_PID $FG_PID" pids p i=0
  while [ "$i" -lt "${#P_PID[@]}" ]; do
    [ -z "${P_XONG[$i]:-}" ] && goc="$goc ${P_PID[$i]}"
    i=$((i + 1))
  done
  goc="$(echo $goc)"
  if [ -n "$goc" ]; then
    pids="$(cay $goc)"
    kill -TERM $pids 2>/dev/null
    i=0
    while [ "$i" -lt 20 ] && con_song $pids; do
      sleep 0.5
      i=$((i + 1))
    done
    for p in $pids; do con_song "$p" && kill -KILL "$p" 2>/dev/null; done
  fi
  echo "ci-db-chia-phan: dừng theo tín hiệu $1" >&2
  exit $((128 + $1))
}
trap 'dung 15' TERM
trap 'dung 2' INT

# A step the command waits for runs in the background: `wait` returns at once on a signal, a foreground command not.
cho() { # <log> <steps> <size> <half>
  local log="$1"
  shift
  chay "$@" >"$log" 2>&1 &
  FG_PID=$!
  wait "$FG_PID"
  ma=$?
  FG_PID=""
}

# chuan-bi once on Postgres 1, before any part: two parts recreating the login role at once would break each other.
t=$(date +%s)
cho "$OUT/nhat-ky/chuan-bi.log" chuan-bi "" ""
ghi chuan-bi "$ma" "$(($(date +%s) - t))"
[ "$ma" -eq 0 ] || ket

trap pg2_go EXIT
PG2_BAT=$(date +%s)
chuoi_pg2 >"$OUT/nhat-ky/cach-ly-bai-db.log" 2>&1 &
PG2_PID=$!
chay_be

# dem reads every report in the folder, a red part's too: CI's total job counts whatever the parts left.
t=$(date +%s)
cho "$OUT/nhat-ky/dem.log" dem "" ""
ghi dem "$ma" "$(($(date +%s) - t))"
ket
