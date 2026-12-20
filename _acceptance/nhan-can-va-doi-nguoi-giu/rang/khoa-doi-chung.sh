#!/usr/bin/env bash
# Proof of rang/khoa.sh (row 18d, S4-r2 run fix), both directions, with no database:
#   tuan-tu    — two holders started together run one after the other: their [start, end] intervals do not overlap;
#   doi-chung  — the same two commands without the lock do overlap, so the check above can fail;
#   giu-ma     — a red command stays red through the lock (exit 1 and exit 7 come back as they are);
#   nha-khoa   — the lock is gone after a green run, after a red run and after the holder is stopped with TERM;
#   khoa-chet  — a lock left by a holder killed with -9 is taken over, not waited on for ever.
# Exits 0 only when every case holds. Prints 'khoa-doi-chung: <case> sai: <why>' for each case that does not.
set -uo pipefail
cd "$(dirname "$0")/../../.."
D="$(mktemp -d ".acceptance-runs/nhan-can-va-doi-nguoi-giu/khoa-thu-XXXXXX")"
export KHOA_CACH_LY="$D/khoa"
trap 'rm -rf "$D"' EXIT
. "_acceptance/nhan-can-va-doi-nguoi-giu/rang/khoa.sh"
now() { python3 -c 'import time; print(f"{time.time():.3f}")'; }
sai=0
bao() { echo "khoa-doi-chung: $1 sai: $2"; sai=1; }
export -f now
viec() { local f="$1"; { now; sleep 2; now; } > "$f"; }
export -f viec

overlap() { # 0 when the two intervals in files $1 and $2 overlap
  python3 - "$1" "$2" <<'PY'
import sys
a = [float(x) for x in open(sys.argv[1]).read().split()]
b = [float(x) for x in open(sys.argv[2]).read().split()]
sys.exit(0 if a[0] < b[1] and b[0] < a[1] else 1)
PY
}

# tuan-tu
( . "_acceptance/nhan-can-va-doi-nguoi-giu/rang/khoa.sh"; mot_luot viec "$D/a" ) 2>/dev/null &
( . "_acceptance/nhan-can-va-doi-nguoi-giu/rang/khoa.sh"; mot_luot viec "$D/b" ) 2>/dev/null &
wait
if [ ! -s "$D/a" ] || [ ! -s "$D/b" ]; then bao tuan-tu "một lượt không chạy"; elif overlap "$D/a" "$D/b"; then bao tuan-tu "hai lượt chồng nhau"; fi

# doi-chung
viec "$D/c" & viec "$D/d" & wait
overlap "$D/c" "$D/d" || bao doi-chung "không khoá mà vẫn không chồng: phép so ở tuan-tu không phân biệt được"

# giu-ma
mot_luot false 2>/dev/null; m=$?
[ "$m" -eq 1 ] || bao giu-ma "false qua khoá trả $m, không phải 1"
mot_luot bash -c 'exit 7' 2>/dev/null; m=$?
[ "$m" -eq 7 ] || bao giu-ma "exit 7 qua khoá trả $m"
mot_luot true 2>/dev/null; m=$?
[ "$m" -eq 0 ] || bao giu-ma "true qua khoá trả $m"

# nha-khoa
[ -e "$KHOA_CACH_LY" ] && bao nha-khoa "khoá còn sau lượt xanh hay đỏ"
( . "_acceptance/nhan-can-va-doi-nguoi-giu/rang/khoa.sh"; mot_luot sleep 3 ) 2>/dev/null &
p=$!
for _ in $(seq 1 50); do [ -e "$KHOA_CACH_LY/pid" ] && break; sleep 0.1; done
# bash runs the TERM trap once the running command (sleep 3) ends; the lock must be gone then.
kill -TERM "$p"; wait "$p" 2>/dev/null
[ -e "$KHOA_CACH_LY" ] && bao nha-khoa "khoá còn sau khi người giữ bị TERM"

# khoa-chet
mkdir -p "$KHOA_CACH_LY"
bash -c 'echo $$ > "$1/pid"; kill -9 $$' _ "$KHOA_CACH_LY" 2>/dev/null
( sleep 20; echo treo > "$D/treo" ) & cho=$!
mot_luot true 2>/dev/null; m=$?
kill "$cho" 2>/dev/null; wait "$cho" 2>/dev/null
[ -e "$D/treo" ] && bao khoa-chet "chờ khoá của người giữ đã chết quá 20 s"
[ "$m" -eq 0 ] || bao khoa-chet "lượt sau khoá chết trả $m"

[ "$sai" -eq 0 ] && echo "khoa-doi-chung: tuan-tu, doi-chung, giu-ma, nha-khoa, khoa-chet đều đúng"
exit "$sai"
