#!/usr/bin/env bash
# Measures of the record cach-ly-khong-do-oan that are not a plain vitest file (evals.yaml E3, E8, E9, E10), run from the
# repository root: bash _acceptance/cach-ly-khong-do-oan/rang/chay.sh <E3|E8|E9|E10>
# E3, E8 and E10 start disposable Postgres containers of their own and remove them, with their volumes, on every exit.
# «The runner of before» and «the tests of before» are read with git show at the commit in rang/goc.txt.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
unset PSQL PSQL_LOGIN TEST_ADMIN_URL LANG LC_ALL LC_CTYPE 2>/dev/null || true
rang=_acceptance/cach-ly-khong-do-oan/rang
case "${1:-}" in
  E3) exec node "$rang/so-luot.mjs" ;;
  E8) exec node "$rang/loi-bao.mjs" ;;
  E9) exec node "$rang/so-bai.mjs" ;;
  E10) exec node "$rang/tai-bon-luong.mjs" ;;
  *)
    echo "usage: chay.sh E3|E8|E9|E10" >&2
    exit 2
    ;;
esac
