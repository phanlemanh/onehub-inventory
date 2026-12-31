#!/usr/bin/env bash
# Commands of the record nap-tep-khoa-khi-dang-ghi, one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh <E1|E4|E6|E7|E10|anh> [more arguments of vitest or playwright]
# Every line stands by itself under `set -e`: no command is put after an `&&` or inside a condition, where its red is lost.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
name="${1:-}"
shift || true
OWN=nap-tep-khoa-khi-dang-ghi
vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

case "$name" in
  # The whole file; E2, E3, E5 and E12 read the same run.
  E1) vt tests/$OWN.test.tsx "$@" ;;
  E4) vt tests/$OWN.test.tsx -t "AC-4" "$@" ;;
  # The old tests of the import screen and of the paste dialog. The list is read from the tree, so a new one is run too.
  E6) node _acceptance/$OWN/rang/bai-cu.mjs
      old=()
      while IFS= read -r f; do old+=("$f"); done < <(grep -lE "ImportWizard|ApplyBatches|PasteAdd|paste-add" \
        tests/nap-tep*.test.ts* tests/nhap-*.test.ts* tests/ghep-cot*.test.ts* tests/cot-gia*.test.ts* tests/gia-so*.test.ts* \
        tests/man-ket*.test.ts* tests/them-can*.test.ts* | grep -v "/$OWN\.test\.tsx$" | sort)
      if [ "${#old[@]}" -lt 15 ]; then echo "E6: only ${#old[@]} old test files found" >&2; exit 1; fi
      echo "E6 runs ${#old[@]} old test files: ${old[*]}"
      vt "${old[@]}"
      vt tests/$OWN.test.tsx -t "AC-6" ;;
  # This lane's Postgres unless told otherwise.
  E7) export DB_LANE="${DB_LANE:-l3}" DB_PORT="${DB_PORT:-5589}"
      # Round 1 lost this eval to a Postgres nobody had started, and the refusal came last, after the web server's lines.
      if ! (exec 3<>"/dev/tcp/127.0.0.1/$DB_PORT") 2>/dev/null; then
        echo "E7: NOT MEASURED, the database is not started: nothing answers on port $DB_PORT (make db-up DB_LANE=$DB_LANE DB_PORT=$DB_PORT)" >&2
        exit 3
      fi
      npx playwright test -c playwright.db.config.ts tests/e2e-db/$OWN.spec.ts --project=1024 --project=1440 --reporter=list "$@" ;;
  E10) env -u KHOA_ANH npx playwright test tests/e2e/$OWN.spec.ts --project=1024 --project=1440 --reporter=list "$@" ;;
  # The pictures E8 reads, taken at the graded commit.
  anh) env KHOA_ANH="$PWD/_acceptance/$OWN/evidence" npx playwright test tests/e2e/$OWN.spec.ts --project=1024 --project=1440 \
        -g "pictures for E8" --reporter=list "$@" ;;
  *) echo "unknown eval: $name" >&2; exit 2 ;;
esac
