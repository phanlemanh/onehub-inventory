#!/usr/bin/env bash
# The script evals of go-postgres-kem-volume, one id per call: bash _acceptance/go-postgres-kem-volume/rang/chay.sh <E1..E6>
# E1, E2 and E3 need Docker and the image postgres:16; they make one container at a time and remove only what they made.
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 2
R=_acceptance/go-postgres-kem-volume/rang
case "${1:-}" in
  E1 | E2 | E3) exec node "$R/do-docker.mjs" "$1" ;;
  E4) DATABASE_URL= exec npx vitest run tests/go-postgres-kem-volume.test.ts --coverage.enabled=false --reporter=verbose ;;
  E5) DATABASE_URL= exec npx vitest run tests/ci-db-chia-phan.test.ts --coverage.enabled=false --reporter=verbose ;;
  E6) node "$R/kiem-diff.mjs" && exec node "$R/pha-diff.mjs" ;;
  *) echo "cách dùng: chay.sh E1|E2|E3|E4|E5|E6" >&2; exit 2 ;;
esac
