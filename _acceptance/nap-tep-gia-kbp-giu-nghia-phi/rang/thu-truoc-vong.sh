#!/usr/bin/env bash
# The checks asked for before the code of this row is saved: `kiem` (make check, the build, the server tests of the row and the one
# older file that met the columns held back), then, only when those are green, the browser suite. It prints the hash of the tree it
# read, before and after: the saved tree has to carry the same one. `bam` prints the hash alone. Not evidence; the grading round
# runs its own.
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

KET="" DO=0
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
  *) echo "usage: thu-truoc-vong.sh bam | kiem" >&2; exit 2 ;;
esac
echo "THU $1: node $(node -v) | $KET| cay truoc $TRUOC | cay sau $(bam)"
exit "$DO"
