#!/usr/bin/env bash
# The grading bench of tra-loi-thanh-ket-qua-goi (row ZL-6): bash …/rang/chay.sh <E1…E13>
# Stage 1 holds E10 only; the other branches come with the stages that build what they grade.
# No command here reaches the real Claude API: the key is empty for all of them.
# Exit: 0 when the branch gave what its eval expects, 1 otherwise, 2 for a branch that is not there.
set -uo pipefail
cd "$(dirname "$0")/../../.."
export ANTHROPIC_API_KEY= NO_COLOR=1
RANG=_acceptance/tra-loi-thanh-ket-qua-goi/rang
doc() { node --conditions=react-server --import tsx "$RANG/doc-bao-cao.ts" "$@"; }

# A break counts only when the run is red and says the pinned words.
do_ghim() { # <words> <args of doc-bao-cao…>
  local words=$1 said; shift
  if said=$(doc "$@"); then echo "BREAK STAYED GREEN: $*"; return 1; fi
  if ! grep -qF "$words" <<<"$said"; then echo "BREAK WITHOUT «$words»: $*"; return 1; fi
  echo "red as it should be: $words"
}

case "${1:-}" in
  E10)
    doc || exit 1
    fail=0
    do_ghim "wrong price suggested" --pha sai-gia || fail=1
    do_ghim "message missing from the run" --pha bot-tin || fail=1
    do_ghim "measured another version" --pha doi-cau-lenh || fail=1
    exit $fail
    ;;
  *) echo "no such branch yet: ${1:-}"; exit 2 ;;
esac
