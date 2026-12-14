#!/usr/bin/env bash
# The measurement of row 1z (AC-7, AC-8), run once, on the grading machine (rule 34 of the batch): `make ci-db` and
# `make ci-db-chia-phan` on the same clean commit, each on a Postgres of its own started for it, into a folder outside
# the repository — a report written inside would make the next run's tree dirty — then the reports, the screens and the
# first lines are copied to the record's do/, which rang/so-tung-bai.mjs reads.
#
#   bash _acceptance/ci-db-chia-phan-tren-may/rang/do-hai-cach.sh [--muc <n>] [--ra <folder>] [--in]
#     no --muc    both runs, the split one at the command's default level → do/noi-duoi, do/chia-phan
#     --muc <n>   only the split run, at level n → do/chia-phan-<n> (the run again after lowering the default)
#     --ra        where the runs write (default $TMPDIR/ci-db-chia-phan-do); each part's own log stays there
#     --in        print what would run, run nothing
#   DB_LANE (default un), DB_PORT (default 5588): the Postgres of the runs, `make db-up` / `make db-down`.
#
# Stops before running on a tree with changes, on a do/ or --ra folder of the same name already there, or on a container
# of the lane's name already running (it is someone else's: this command removes only what it started). After the tail
# run it checks the tree again: a run that leaves files in the tree would make the split run's first line dirty.
# A red run is a result, not a failure: both runs go on, and the exit code of each is printed.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
H=_acceptance/ci-db-chia-phan-tren-may
LANE="${DB_LANE:-un}"
PORT="${DB_PORT:-5588}"
CONTAINER="onehub-inventory-db-$LANE"
muc="" in=""
ra="${TMPDIR:-/tmp}"
ra="${ra%/}/ci-db-chia-phan-do"
while [ "$#" -gt 0 ]; do
  case "$1" in
    --muc)
      muc="${2:-}"
      shift 2
      ;;
    --ra)
      ra="${2:-}"
      shift 2
      ;;
    --in)
      in=1
      shift
      ;;
    *)
      echo "cách dùng: bash $H/rang/do-hai-cach.sh [--muc <n>] [--ra <thư mục>] [--in]" >&2
      exit 2
      ;;
  esac
done
case "$muc" in "" | 1 | 2 | 3) ;; *)
  echo "do-hai-cach: --muc là 1, 2 hoặc 3" >&2
  exit 2
  ;;
esac
if [ -n "$muc" ]; then luot=("chia-phan-$muc"); else luot=(noi-duoi chia-phan); fi

sha="$(git rev-parse HEAD)" || exit 2
bad=""
[ -z "$(git status --porcelain)" ] || bad="cây có tệp sửa — đo trên cây sạch"
for l in "${luot[@]}"; do
  [ -e "$H/do/$l" ] && bad="${bad:+$bad; }$H/do/$l đã có"
  [ -e "$ra/$l" ] && bad="${bad:+$bad; }$ra/$l đã có"
done
docker ps -a --format '{{.Names}}' 2>/dev/null | grep -qx "$CONTAINER" && bad="${bad:+$bad; }container $CONTAINER đang có"
if [ -n "$bad" ]; then
  echo "do-hai-cach: dừng trước khi chạy — $bad"
  exit 2
fi

echo "do-hai-cach: commit $sha · lượt ${luot[*]} · Postgres $CONTAINER cổng $PORT · ghi ở $ra"
if [ -n "$in" ]; then
  for l in "${luot[@]}"; do
    case "$l" in
      noi-duoi) echo "  make db-up · make ci-db DB_PORT=$PORT CI_DB_OUT=$ra/noi-duoi · make db-down" ;;
      *) echo "  make db-up · ${muc:+CHIA_PHAN_CUNG_LUC=$muc }make ci-db-chia-phan DB_PORT=$PORT CI_DB_OUT=$ra/$l · make db-down" ;;
    esac
  done
  echo "  chép báo cáo, man-hinh.log, nhat-ky/dau.txt, nhat-ky/cach-ly-bai-db.log vào $H/do/"
  exit 0
fi

db_len() { make db-up DB_LANE="$LANE" DB_PORT="$PORT" >/dev/null && trap db_xuong EXIT; }
db_xuong() {
  make db-down DB_LANE="$LANE" >/dev/null 2>&1
  trap - EXIT
}

noi_duoi() {
  local o="$ra/noi-duoi" ma
  mkdir -p "$o/nhat-ky" || return 2
  printf 'commit %s\ncay sach\nout %s\nbat_dau %s\n' "$sha" "$o" "$(date +%s)" >"$o/nhat-ky/dau.txt"
  echo "do-hai-cach: commit $sha · cây sạch · nối đuôi · báo cáo ở $o" | tee "$o/man-hinh.log"
  make ci-db DB_PORT="$PORT" CI_DB_OUT="$o" 2>&1 | tee -a "$o/man-hinh.log"
  ma=${PIPESTATUS[0]}
  printf 'ket_thuc %s\n' "$(date +%s)" >>"$o/nhat-ky/dau.txt"
  echo "do-hai-cach: noi-duoi xong, mã $ma"
}

chia_phan() { # <run name>
  local o="$ra/$1" ma
  mkdir -p "$o" || return 2
  if [ -n "$muc" ]; then
    CHIA_PHAN_CUNG_LUC="$muc" make ci-db-chia-phan DB_LANE="$LANE" DB_PORT="$PORT" CI_DB_OUT="$o" 2>&1 | tee "$o/man-hinh.log"
  else
    make ci-db-chia-phan DB_LANE="$LANE" DB_PORT="$PORT" CI_DB_OUT="$o" 2>&1 | tee "$o/man-hinh.log"
  fi
  ma=${PIPESTATUS[0]}
  echo "do-hai-cach: $1 xong, mã $ma"
}

# The reports, the screen and the first line; each part's own log stays in --ra. Reports and logs are gzipped
# (rang/so-tung-bai.mjs reads <name>.gz): the repository refuses files over 500 KB.
chep() { # <run name>
  local f
  (cd "$ra/$1" && find . -name '*.json' -o -name man-hinh.log -o -path ./nhat-ky/dau.txt -o -path ./nhat-ky/cach-ly-bai-db.log) |
    while IFS= read -r f; do
      mkdir -p "$H/do/$1/$(dirname "$f")" && cp "$ra/$1/$f" "$H/do/$1/$f"
      case "$f" in ./nhat-ky/dau.txt) ;; *) gzip -9n "$H/do/$1/$f" ;; esac
    done
}

for l in "${luot[@]}"; do
  if [ "$l" = chia-phan ] && [ -n "$(git status --porcelain)" ]; then
    echo "do-hai-cach: lượt nối đuôi để lại tệp trong cây — lượt chia phần sẽ báo cây bẩn; dừng:"
    git status --porcelain
    exit 1
  fi
  db_len || {
    echo "do-hai-cach: make db-up hỏng"
    exit 1
  }
  if [ "$l" = noi-duoi ]; then noi_duoi; else chia_phan "$l"; fi
  db_xuong
done
for l in "${luot[@]}"; do chep "$l"; done
echo "do-hai-cach: đã chép vào $H/do/ — kế: node $H/rang/so-tung-bai.mjs và --phut"
