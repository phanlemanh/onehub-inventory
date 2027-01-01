#!/usr/bin/env bash
# Commands of the record nap-tep-xoa-chu-goc, one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh <E1|E2|E3|E4> [more arguments of vitest]
# E1 and E3 need this lane's Postgres first: make db-up. Never two of them at once. E4 starts three of its own and takes them away.
# Every line stands by itself under `set -e`: no command is put after an `&&` or inside a condition, where its red is lost.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1 DATABASE_URL= ANTHROPIC_API_KEY= DB_LANE="${DB_LANE:-l3}" DB_PORT="${DB_PORT:-5589}"
OWN=nap-tep-xoa-chu-goc
name="${1:-}"
shift || true

# A case that did not run proves nothing: the whole run is red when one was skipped, or when none passed.
whole() {
  local log rc=0
  log="$(mktemp)"
  "$@" 2>&1 | tee "$log" || rc=$?
  if [ "$rc" -ne 0 ]; then return "$rc"; fi
  if ! grep -E '^ *Tests +[1-9][0-9]* passed' "$log" >/dev/null; then echo "no case ran" >&2; return 3; fi
  if grep -E '^ *Tests +.*(skipped|todo)' "$log" >/dev/null; then echo "a case was skipped" >&2; return 6; fi
}

case "$name" in
  E1) whole npx vitest run tests/$OWN-cho-chu.test.ts --coverage.enabled=false --reporter=verbose
      whole npx vitest run -c vitest.db.config.ts tests/db/$OWN.db.test.ts --reporter=verbose "$@" ;;
  E2) npx vitest run tools/deploy/deploy.test.ts tools/deploy/so-tay-khop.test.ts -t "make don-chu-goc|make don-anh|so-tay|khối" \
        --coverage.enabled=false --reporter=verbose "$@" ;;
  E3) bash db/scripts/cach-ly.sh ;;
  # The list is read from the tree, so a new one is run too.
  E4) old=()
      while IFS= read -r f; do old+=("$f"); done < <(grep -lE "import_runs|createImportsHandlers|erase_contact" tests/db/*.db.test.ts | grep -v "/$OWN\.db\.test\.ts$" | sort)
      if [ "${#old[@]}" -lt 30 ]; then echo "E4: only ${#old[@]} old test files found" >&2; exit 1; fi
      echo "E4 runs ${#old[@]} old test files: ${old[*]}"
      # First the three lanes themselves, with a made-up docker and npx: a red or a lost lane has to turn E4 red.
      node --test "_acceptance/$OWN/rang/ba-lan-thu.mjs"
      # exec: a stop sent to this shell has to reach the one that takes the three Postgres away.
      exec node "_acceptance/$OWN/rang/ba-lan.mjs" ".acceptance-runs/$OWN/E4-$(date +%Y%m%dT%H%M%S)" "${old[@]}" ;;
  *) echo "unknown eval: $name" >&2; exit 2 ;;
esac
