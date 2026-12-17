#!/usr/bin/env bash
# Commands of the record chuan-hoa-he-design (VP11, slice 1), one per eval group, run from the repository root.
# Usage: bash _acceptance/chuan-hoa-he-design/rang/chay.sh <E-id>
set -euo pipefail
cd "$(dirname "$0")/../../.."

pw() { npx playwright test "$@" --reporter=list; }
# The signed-in evals need the caller's own lane: no default, so a run on another lane never reaches lane vp11's
# Postgres (luat-cham-va-bai-do-hong, class C5). Set DB_LANE and DB_PORT of your lane (make db-up).
need_lane() {
  for v in DB_LANE DB_PORT; do
    [ -n "${!v:-}" ] || { echo "chay.sh: $v is not set — set DB_LANE and DB_PORT of your own lane; there is no default lane" >&2; exit 2; }
  done
}

case "${1:-}" in
  E1) pw tests/e2e/chuan-hoa-mau.spec.ts -g "AC-1 · " ;;
  E3) pw tests/e2e/chuan-hoa-mau.spec.ts -g "AC-2 · " ;;
  E4) pw tests/e2e/chuan-hoa-mau.spec.ts -g "AC-3 · " ;;
  E19) pw tests/e2e/chuan-hoa-mau.spec.ts -g "AC-11 · " ;;
  # E5 also measures Tuỳ chỉnh của sàn (no record: Enter moves down), a signed-in screen, on this record's DB lane.
  E5) need_lane && pw tests/e2e/chuan-hoa-sua-o.spec.ts -g "AC-4 · " && npx vitest run src/components/candidate/data-region-keys.test.tsx --coverage.enabled=false --reporter=verbose \
        && npx playwright test -c playwright.db.config.ts tests/e2e-db/chuan-hoa-ghi-mot-lan.spec.ts -g "AC-4 · " --reporter=list ;;
  E6) pw tests/e2e/chuan-hoa-sua-o.spec.ts -g "AC-5 · " ;;
  E7) pw tests/e2e/chuan-hoa-sua-o.spec.ts -g "AC-6 · " ;;
  E8) pw tests/e2e/chuan-hoa-sua-o.spec.ts -g "AC-7 · " && npx vitest run src/components/candidate/cell-editor.test.tsx --coverage.enabled=false --reporter=verbose ;;
  E9) pw tests/e2e/chuan-hoa-tro-giup.spec.ts ;;
  E18) need_lane && npx playwright test -c playwright.db.config.ts tests/e2e-db/chuan-hoa-ghi-mot-lan.spec.ts --reporter=list ;;
  E12) need_lane && make -s design-role-table && npx playwright test -c playwright.db.config.ts --reporter=list ;;
  # The round's own commits only, from the approved record (ae33fce6), first parent, no merges: what other rows bring
  # in through a merge (row 11 adds reui/stepper.tsx by the CLI) is not this round's, and the measure stays the same
  # after this branch is merged (kit item 9: merge-base to HEAD means nothing then).
  # Head fixed at the PR #136 tip merged into main (f91baac1), not HEAD: on main or another branch HEAD's first parent
  # is no longer this round's history (luat-cham-va-bai-do-hong, class C1).
  E13) touched="$(git log --first-parent --no-merges --format= --name-only ae33fce6..f91baac14e477d0b93490347226ac49ecf04ba8d -- src/components/ui src/components/reui | sort -u)"
       if [ -n "$touched" ]; then echo "vendor files changed by this round:"; echo "$touched"; exit 1; fi
       [ "$(git log --first-parent --no-merges --format=%H ae33fce6..f91baac14e477d0b93490347226ac49ecf04ba8d | wc -l)" -gt 0 ] || { echo "no commit of this round found"; exit 1; }
       echo "vendor folders untouched" ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
