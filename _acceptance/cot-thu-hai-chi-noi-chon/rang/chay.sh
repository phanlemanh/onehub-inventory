#!/usr/bin/env bash
# Commands of the record cot-thu-hai-chi-noi-chon (row IA-3), one per eval, run from the repository root.
# Usage: bash _acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh <E-id>
# Red when a run finds no case: a filter that picks nothing must not pass.
# Database browser runs use lane U (batch rule 5): make db-up DB_LANE=u DB_PORT=5587 first.
set -euo pipefail
cd "$(dirname "$0")/../../.."

SLUG=cot-thu-hai-chi-noi-chon
MAIN=870dec6d8d456b818fdddc782d580b9fd62456a0

# Runs a command, prints its output, and is red when it failed or ran no case.
must_run() {
  local out status
  set +e
  out="$("$@" 2>&1)"
  status=$?
  set -e
  printf '%s\n' "$out"
  [ "$status" -eq 0 ] || return "$status"
  if ! printf '%s\n' "$out" | grep -Eq '([1-9][0-9]* passed)|(Tests +[1-9][0-9]* passed)'; then
    echo "chay.sh: 0 ca chay" >&2
    return 1
  fi
}
# The browser runs use the sample company (no database): a blank DATABASE_URL (a space, which Next keeps and the config
# reads as absent) keeps .env.local from naming one, as in _acceptance/sua-nhanh-tren-dien-thoai/rang/chay.sh.
pw() { must_run env DATABASE_URL=" " npx playwright test "$@" --workers=2 --reporter=list; }
pwdb() { must_run env DB_LANE="${DB_LANE:-u}" DB_PORT="${DB_PORT:-5587}" npx playwright test -c playwright.db.config.ts "$@" --workers=1 --reporter=list; }
vt() { must_run npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }

UNIT=tests/$SLUG.test.tsx
E2E=tests/e2e/$SLUG.spec.ts

# Counts it()/test() blocks of a file at a commit; 0 when the file is absent there.
count_cases() { git show "$1:$2" 2>/dev/null | grep -Ec '^\s*(it|test)(\.each\([^)]*\))?\(' || true; }
count_expects() { git show "$1:$2" 2>/dev/null | grep -o 'expect(' | grep -c . || true; }
count_skips() { git show "$1:$2" 2>/dev/null | grep -Ec '\.(skip|todo|fixme|only)\(' || true; }

# AC-9: the old tests of 2a, 2c, 2d and the App Shell change where they measure, none is dropped.
kept_tests() {
  local f main head bad=0
  printf '%-48s %6s %6s %7s %7s\n' file main HEAD exp-main exp-HEAD
  for f in tests/app-shell.test.tsx tests/app-shell-status-shortcuts.test.tsx tests/second-column-views.test.tsx \
    tests/dia-ly.test.tsx src/modules/listings/ui/geo-tree.test.ts tests/e2e/app-shell.spec.ts \
    tests/e2e-db/dia-ly.spec.ts tests/e2e-db/goc-nhin.spec.ts; do
    main="$(count_cases "$MAIN" "$f")"
    head="$(count_cases HEAD "$f")"
    local em eh
    em="$(count_expects "$MAIN" "$f")"
    eh="$(count_expects HEAD "$f")"
    printf '%-48s %6s %6s %7s %7s\n' "$f" "$main" "$head" "$em" "$eh"
    if [ "$head" -lt "$main" ]; then
      echo "tests dropped from $f: $main → $head" >&2
      bad=1
    fi
    if [ "$eh" -lt "$em" ]; then
      echo "assertions dropped from $f: $em → $eh" >&2
      bad=1
    fi
    if [ "$(count_skips HEAD "$f")" -gt "$(count_skips "$MAIN" "$f")" ]; then
      echo "new skip in $f" >&2
      bad=1
    fi
  done
  return "$bad"
}

# AC-8: the reproduction landed before the fix, and its red run on main is on file.
red_first() {
  local sha
  sha="$(tr -d '[:space:]' <"_acceptance/$SLUG/rang/ac8-do.sha")"
  git merge-base --is-ancestor "$sha" HEAD || { echo "AC-8 test commit $sha is not in HEAD" >&2; return 1; }
  git cat-file -e "$sha:$E2E" || { echo "AC-8 test commit $sha has no $E2E" >&2; return 1; }
  if ! git diff --quiet "$MAIN" "$sha" -- src/; then
    echo "AC-8 test landed with the fix" >&2
    return 1
  fi
  local log="_acceptance/$SLUG/rang/ac8-do.txt"
  grep -Eq '(^|[^0-9])4 failed' "$log" || { echo "no red run on main recorded" >&2; return 1; }
  grep -q 'but a click there did not fold' "$log" || { echo "AC-8 L1 never seen red" >&2; return 1; }
  grep -q 'off the button' "$log" || { echo "AC-8 L2 never seen red" >&2; return 1; }
}

case "${1:-}" in
  E1) vt "$UNIT" -t "places only" && pw "$E2E" -g "AC-1 · " ;;
  E2) vt "$UNIT" -t "status strip" && pw "$E2E" -g "AC-2 · " ;;
  E3) pw "$E2E" -g "AC-3 · " ;;
  E4) pw "$E2E" -g "AC-4 · " ;;
  E5) vt "$UNIT" tests/second-column-views.test.tsx -t "views button" && pwdb tests/e2e-db/goc-nhin.spec.ts ;;
  E6) pw "$E2E" tests/e2e/app-shell.spec.ts -g "AC-6 · |fold" ;;
  E7) pw "$E2E" -g "AC-7 · " ;;
  E8) red_first && pw "$E2E" -g "AC-8 · " ;;
  E9) kept_tests && vt tests/app-shell.test.tsx tests/app-shell-status-shortcuts.test.tsx tests/second-column-views.test.tsx \
        tests/dia-ly.test.tsx src/modules/listings/ui/geo-tree.test.ts \
      && pw tests/e2e/app-shell.spec.ts && pwdb tests/e2e-db/dia-ly.spec.ts tests/e2e-db/vp13.spec.ts ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
