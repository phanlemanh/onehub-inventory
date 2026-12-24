#!/usr/bin/env bash
# Commands of the record nap-tep-trang-thai-da-giao-dich (row NT-S), one per eval, run from the repository root.
# Usage: bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh <E-id | anh>
# E2, E4, E5, E6, E7, E8, E13, E14 and `anh` need this record's lane first: make db-up DB_LANE=c DB_PORT=5581.
# Never two of them at once on a new Postgres: both create the shared roles, and one dies of a duplicate key.
# No command calls the real API. The red direction of each: rang/hai-chieu.mjs.
set -euo pipefail
cd "$(dirname "$0")/../../.."
RECORD=_acceptance/nap-tep-trang-thai-da-giao-dich
SPEC=tests/e2e-db/nap-tep-trang-thai-da-giao-dich.spec.ts

# A name filter that matches no case still exits 0 with every case skipped: ask for at least one passed case.
passed() {
  local out rc=0
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  # grep reads all its input: with pipefail, grep -q stopping early would kill sed with SIGPIPE on a long output.
  printf '%s\n' "$out" | sed $'s/\033\\[[0-9;]*m//g' | grep -E 'Tests +[1-9][0-9]* passed' >/dev/null || {
    echo "no case ran" >&2
    return 3
  }
}
# vitest reads a path as a name filter: a missing test file would let the others pass alone, so name it first.
need() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "missing test file: $f" >&2; return 4; }; done
}
export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
UNIT=tests/nap-tep-trang-thai-da-giao-dich.test.tsx
DB=tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts
vt() { passed npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
vdb() { need "$DB"; passed npx vitest run -c vitest.db.config.ts "$DB" -t "$1" --reporter=verbose; }

# AC-6: no old case is left out. vitest skips none at all; a browser case may skip a width, never every width. The cases
# that only take pictures run when a round asks for them, each by its own variable: they are named here one by one.
PICTURES='pictures of the four states|chup nhap-tep: every step of ban\.xlsx and gon\.xlsx to Xong, for the grader|chup dau chu: a team lead.s preview with the list agent picker, closed and open, for the grader|chup bang hang: the empty inventory, then the E15 file on it, for the grader|hinh dang anh: the pictures of the block, the merge offer and the error line, for the grader|ghep cot theo chuan anh: the column step of a real-shaped file, for the gate and the grader|pictures of the hand-typed file on a company with its own field of four options|pictures of the step at the four widths, light and dark|pictures · the two blocks and the record'
whole() {
  local out rc=0
  out="$(passed "$@")" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  ! printf '%s\n' "$out" | grep -E '^ *Tests +.*(skipped|todo)' || { echo "a case was skipped" >&2; return 6; }
}
every_case_at_some_width() {
  local out rc=0 ran left
  out="$("$@" 2>&1)" || rc=$?
  printf '%s\n' "$out"
  [ "$rc" -eq 0 ] || return "$rc"
  at() { grep -E "^ +$1 " | grep -vE "› ($PICTURES)" | grep -oE 'tests/e2e-db/[^ ]+:[0-9]+:[0-9]+' | sort -u; }
  ran="$(printf '%s\n' "$out" | at '(✓|ok)' || true)"
  left="$(printf '%s\n' "$out" | at '-' || true)"
  [ -n "$ran" ] || { echo "no case ran" >&2; return 3; }
  left="$(comm -13 <(printf '%s\n' "$ran") <(printf '%s\n' "$left") | grep . || true)"
  [ -z "$left" ] || { echo "a case was skipped at every width: $left" >&2; return 6; }
}

# AC-6: against the point this branch left main, no old test or fixture changed; events.test.ts only gained lines.
# The point this row starts from: where the branch left main, or the commit of the row it stands on (do/dung-tren.txt)
# until main holds that row. That commit must be in this branch, hold all of main this branch has, and be from before
# this row, or it would hide what this row changed.
start_of_row() {
  local left on
  left="$(git merge-base HEAD origin/main)"
  on="$(cat "$RECORD/do/dung-tren.txt")"
  if git merge-base --is-ancestor "$on" origin/main; then
    echo "$left"
    return
  fi
  git merge-base --is-ancestor "$on" HEAD && git merge-base --is-ancestor "$left" "$on" &&
    [ -z "$(git ls-tree --name-only "$on" src/modules/imports/deal-words.ts)" ] ||
    { echo "$on is not a row this branch stands on" >&2; return 6; }
  echo "$on"
}
old_cases_unchanged() {
  local base changed
  base="$(start_of_row)" || return 6
  changed="$(git diff --name-only --diff-filter=a "$base" -- tests 'src/**/*.test.ts' 'src/**/*.test.tsx' evals |
    grep -vx src/modules/listings/events.test.ts || true)"
  # Nothing at all once the branch is in main; else no line taken away.
  [[ "$(git diff --numstat "$base" -- src/modules/listings/events.test.ts | cut -f2)" =~ ^0?$ ]] ||
    changed="$changed src/modules/listings/events.test.ts"
  [ -z "${changed// /}" ] || { echo "an old case was changed: $changed" >&2; return 5; }
}

case "${1:-}" in
  E1) need "$UNIT"; vt "$UNIT" -t "AC-1 · one reason for each spelling" ;;
  E2) vdb "AC-1 · every row keeps its reason" ;;
  E3) need "$UNIT"; vt "$UNIT" -t "AC-2 · the question says what an import can set" ;;
  E4)
    need "$UNIT"
    vt "$UNIT" -t "AC-3 · the history keeps known status phrases and nothing else"
    vdb "AC-3 · the file's own word is in the history"
    ;;
  E5) vdb "AC-4 · a dealt unit cannot be sent" ;;
  E6)
    need "$UNIT"
    vt "$UNIT" -t "AC-5 · one press never answers the next file"
    vdb "AC-5 · one press never answers the next file"
    ;;
  E7)
    old_cases_unchanged
    whole npx vitest run --coverage.enabled=false --reporter=verbose tests/nhap- tests/nap-tep- tests/them-can-tren-luoi \
      src/modules/imports src/modules/listings/events.test.ts src/modules/listings/ui/record-parts/history.test.tsx
    whole npx vitest run -c vitest.db.config.ts tests/db/nhap- tests/db/nap-tep- tests/db/lich-su-
    every_case_at_some_width npx playwright test -c playwright.db.config.ts tests/e2e-db/nhap- tests/e2e-db/nap-tep- tests/e2e-db/dan- \
      --reporter=list
    ;;
  E8)
    need "$SPEC"
    npx playwright test -c playwright.db.config.ts "$SPEC" --project=1440 -g "the word of the file" --reporter=list
    ;;
  E9) NODE_OPTIONS=--conditions=react-server npx tsx "$RECORD/do/dem-nts.ts" ;;
  E13) vdb "AC-7 · one reason, in one order" ;;
  E14)
    need "$UNIT"
    vt "$UNIT" -t "AC-4 · the dictionary never puts a dealt word on sale"
    vdb "AC-4 · the notes written are the notes of the preview"
    ;;
  # E10's frames: four states, two widths each, light and dark. Red when one is missing or older than this run.
  anh)
    need "$SPEC"
    since="$(mktemp "${TMPDIR:-/tmp}/nts-anh.XXXXXX")"
    trap 'rm -f "$since"' EXIT
    TRANG_THAI_ANH=1 npx playwright test -c playwright.db.config.ts "$SPEC" --project=1440 -g "pictures" --reporter=list
    missing=""
    for frame in {nhom-da-ban,ly-do,ly-do-da-chon}-{1024,1440} lich-su-co-chu-{390,1440}; do
      for tail in sang toi; do
        f="$RECORD/evidence/$frame-$tail.png"
        [ "$f" -nt "$since" ] || missing="$missing $f"
      done
    done
    [ -z "$missing" ] || { echo "missing frames:$missing" >&2; exit 5; }
    echo "16 frames"
    ;;
  *) echo "unknown eval: ${1:-}" >&2; exit 2 ;;
esac
