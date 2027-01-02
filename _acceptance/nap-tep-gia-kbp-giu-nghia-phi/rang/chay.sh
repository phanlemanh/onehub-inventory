#!/usr/bin/env bash
# The grading commands of nap-tep-gia-kbp-giu-nghia-phi, one per eval: the checks, then the breaks each of them has to turn red. An
# eval that needs a Postgres starts its own and removes it, unless DB_LANE and DB_PORT name one that already runs.
# `E7` takes the pictures with KBP_ANH=1. Plain commands one after another, so that `set -e` stops at the first red.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# Blank, not unset: a program started in a tree with a .env file would read the address from there.
export DATABASE_URL="" MIGRATE_DATABASE_URL=""
ROW=nap-tep-gia-kbp-giu-nghia-phi
R=_acceptance/$ROW/rang

postgres() { # lane, port
  if [ -n "${DB_LANE:-}" ] && [ -n "${DB_PORT:-}" ]; then return 0; fi
  export DB_LANE="$1" DB_PORT="$2"
  trap 'make db-down >/dev/null 2>&1 || true' EXIT
  make db-up
}
vt() { npx vitest run --coverage.enabled=false "$@"; }
pg() { npx vitest run -c vitest.db.config.ts "tests/db/$ROW.db.test.ts" -t "$1"; }
# No --reporter here: on the command line it takes the place of the config's own list, and the hydration guard is in it.
trang() { npx playwright test -c playwright.db.config.ts "tests/e2e-db/$ROW.spec.ts" --project=1024 --project=1440 --retries=0 "$@"; }

# Every older file that imports: unchanged by this row, and with a result of its own. The server files go over three Postgres.
bai_cu() {
  node --test "$R/khong-doi-thu.mjs" "$R/ba-lan-thu.mjs"
  bash "$R/khong-doi.sh" "$(cat "$R/goc.txt")" "$R/bai-cu-nhanh.txt"
  bash "$R/khong-doi.sh" "$(cat "$R/goc.txt")" "$R/bai-cu-may-chu.txt"
  KQ="$(mktemp -d)"
  xargs npx vitest run --coverage.enabled=false --reporter=default --reporter=json --outputFile.json="$KQ/nhanh.json" <"$R/bai-cu-nhanh.txt"
  node "$R/du-ket-qua.mjs" "$KQ/nhanh.json" "$R/bai-cu-nhanh.txt"
  # The shell hands itself over, so that a stop reaches the three lanes. No name in the list holds a blank.
  # shellcheck disable=SC2046
  exec node "$R/ba-lan.mjs" ".acceptance-runs/$ROW/E8-$(date +%Y%m%dT%H%M%S)" $(cat "$R/bai-cu-may-chu.txt")
}

case "${1:-}" in
  E1)
    vt "tests/$ROW.test.ts"
    node "$R/pha.mjs" E1
    ;;
  E2)
    postgres kbp-e2 5802
    pg "moi duong: |nap lai: "
    node "$R/pha.mjs" E2
    ;;
  E3)
    postgres kbp-e3 5803
    pg "cot phi: "
    node "$R/pha.mjs" E3
    ;;
  E4)
    postgres kbp-e4 5804
    pg "dan vao luoi: "
    node "$R/pha.mjs" E4
    ;;
  E5)
    vt "tests/$ROW-man.test.tsx"
    node "$R/pha.mjs" E5
    ;;
  E6)
    postgres kbp-e6 5806
    trang -g "gia kbp"
    node "$R/pha.mjs" E6
    ;;
  E7)
    postgres kbp-e7 5807
    trang -g "anh kbp"
    ;;
  E8) bai_cu ;;
  E9)
    postgres kbp-e9 5809
    pg "cot khac: "
    node "$R/pha.mjs" E9
    ;;
  *)
    echo "usage: chay.sh E1 | E2 | E3 | E4 | E5 | E6 | E7 | E8 | E9" >&2
    exit 2
    ;;
esac
