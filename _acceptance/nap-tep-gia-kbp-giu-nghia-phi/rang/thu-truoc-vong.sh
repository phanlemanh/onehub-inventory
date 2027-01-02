#!/usr/bin/env bash
# The checks asked for before the code of this row is saved: `kiem` (make check, the build, the server tests of the row and the one
# older file that met the columns held back), then, only when those are green, the browser suite. It prints the hash of the tree it
# read, before and after: the saved tree has to carry the same one. `bam` prints the hash alone. `bai` tries E1 … E7 and E9, each by
# the very command of evals.yaml, in four groups side by side: every one has a Postgres and ports of its own; `bai E6 …` tries those
# alone, one after the other. Not evidence; the grading round runs its own.
set -uo pipefail
cd "$(dirname "$0")/../../.."
R=_acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang

# Everything git would save, in an index of its own: the real index and the tree are not touched.
bam() {
  local dir; dir="$(mktemp -d)"
  GIT_INDEX_FILE="$dir/index" git read-tree HEAD && GIT_INDEX_FILE="$dir/index" git add -A && GIT_INDEX_FILE="$dir/index" git write-tree
}
buoc() { # name, command...
  local name="$1" from=$SECONDS ma; shift
  "$@"; ma=$?
  KET="$KET$name=$ma ($((SECONDS - from)) s) "
  [ "$ma" -eq 0 ] || DO=1
}

# One group of evals, one after the other; a red one does not hold the next back. The logs and the exit codes go to $NHAT.
nhom() {
  local e cmd from ma
  for e in "$@"; do
    cmd="$(awk -v id="$e" '$1 == "-" && $2 == "id:" { on = ($3 == id) } on && $1 == "cmd:" { sub(/^ *cmd: /, ""); print; exit }' "$R/../evals.yaml")"
    from=$SECONDS
    env -u DB_LANE -u DB_PORT bash -c "${cmd:?no command for $e}" >"$NHAT/$e.log" 2>&1; ma=$?
    echo "$e=$ma ($((SECONDS - from)) s)" | tee "$NHAT/$e.ma"
  done
}

KET="" DO=0 CAC=""
TRUOC="$(bam)"
case "${1:-}" in
  bam) echo "$TRUOC"; exit 0 ;;
  kiem)
    buoc check make check
    buoc build npm run build
    BA_LAN_LANES=2 buoc may-chu node "$R/ba-lan.mjs" ".acceptance-runs/nap-tep-gia-kbp-giu-nghia-phi/thu-$(date +%Y%m%dT%H%M%S)" \
      tests/db/nap-tep-gia-kbp-giu-nghia-phi.db.test.ts tests/db/chep-1.db.test.ts
    [ "$DO" -eq 1 ] || buoc e2e make e2e
    ;;
  bai)
    NHAT=".acceptance-runs/nap-tep-gia-kbp-giu-nghia-phi/bai-$(date +%Y%m%dT%H%M%S)"; mkdir -p "$NHAT"
    # E6 before E7, never beside it: the guard of the browser suite goes red when pictures land in a record while it runs.
    shift; CAC="${*:-E1 E2 E3 E4 E5 E6 E7 E9}"
    if [ $# -gt 0 ]; then nhom "$@"; else nhom E6 E7 & nhom E1 E5 & nhom E2 E9 & nhom E3 E4 & wait; fi
    for e in $CAC; do
      ma="$(cat "$NHAT/$e.ma" 2>/dev/null || echo "$e=missing")"; KET="$KET$ma "
      echo "===== $ma"
      # A green one says its totals and its breaks; a red one says everything it has left.
      case "$ma" in "$e=0 "*) grep -E 'Tests |Test Files|passed|skipped|: red with|hydration' "$NHAT/$e.log" ;; *) DO=1; tail -n 150 "$NHAT/$e.log" ;; esac
    done
    ;;
  *) echo "usage: thu-truoc-vong.sh bam | kiem | bai" >&2; exit 2 ;;
esac
echo "THU ${CAC:-$1}: node $(node -v) | $KET| cay truoc $TRUOC | cay sau $(bam)"
exit "$DO"
