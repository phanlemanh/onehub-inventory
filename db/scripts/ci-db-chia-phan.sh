#!/usr/bin/env bash
# The database suite split on this machine the way CI splits it (row 1z, _acceptance/ci-db-chia-phan-tren-may). Each
# part is one call of db/scripts/ci-db.sh with the variables of that part, as the e2e-db-phan matrix of
# .github/workflows/ci.yml calls `make ci-db`; this command selects no test itself.
#
#   bash db/scripts/ci-db-chia-phan.sh          run: chuan-bi once on Postgres 1, the nine browser parts at most
#                                               CHIA_PHAN_CUNG_LUC at once on it, cach-ly-bai-db on a second Postgres
#                                               this command starts and removes, then dem over every report
#   bash db/scripts/ci-db-chia-phan.sh --in     print the ten parts, one per line: part, steps, size, half (tabs)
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
